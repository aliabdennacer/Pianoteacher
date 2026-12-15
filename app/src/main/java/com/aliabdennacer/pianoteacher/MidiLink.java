package com.aliabdennacer.pianoteacher;

import android.content.Context;
import android.media.midi.MidiDevice;
import android.media.midi.MidiDeviceInfo;
import android.media.midi.MidiInputPort;
import android.media.midi.MidiManager;
import android.media.midi.MidiOutputPort;
import android.media.midi.MidiReceiver;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;

import java.io.IOException;

/** Finds the USB piano, listens to its keys and can play notes back through its speakers. */
final class MidiLink {
    interface Listener {
        void onNote(int status, int note, int velocity, long timeNanos);
        void onConnection(String name);
    }

    private final Handler main = new Handler(Looper.getMainLooper());
    private final MidiManager manager;
    private final Listener listener;
    private MidiDevice device;
    private MidiOutputPort fromPiano;
    private volatile MidiInputPort toPiano;
    private int openingId = -1;
    private String name = "";
    private boolean started;

    private final MidiManager.DeviceCallback watcher = new MidiManager.DeviceCallback() {
        @Override public void onDeviceAdded(MidiDeviceInfo info) { tryOpen(info); }
        @Override public void onDeviceRemoved(MidiDeviceInfo info) {
            if (info.getId() == openingId) { close(); scan(); }
        }
    };

    MidiLink(Context context, Listener listener) {
        this.manager = (MidiManager) context.getSystemService(Context.MIDI_SERVICE);
        this.listener = listener;
    }

    boolean supported() { return manager != null; }
    String name() { return name; }

    @SuppressWarnings("deprecation")
    void start() {
        if (manager == null || started) return;
        started = true;
        manager.registerDeviceCallback(watcher, main);
        scan();
    }

    void stop() {
        if (manager == null || !started) return;
        started = false;
        manager.unregisterDeviceCallback(watcher);
        close();
    }

    @SuppressWarnings("deprecation")
    void scan() {
        if (manager == null) return;
        for (MidiDeviceInfo info : manager.getDevices()) tryOpen(info);
    }

    private void tryOpen(final MidiDeviceInfo info) {
        if (openingId != -1) return;
        // A device's output port is where its key presses come out.
        if (info.getType() == MidiDeviceInfo.TYPE_VIRTUAL || info.getOutputPortCount() == 0) return;
        openingId = info.getId();
        manager.openDevice(info, opened -> {
            if (opened == null) { openingId = -1; return; }
            if (!started || openingId != info.getId()) {
                try { opened.close(); } catch (IOException ignored) { }
                return;
            }
            device = opened;
            fromPiano = opened.openOutputPort(0);
            if (info.getInputPortCount() > 0) toPiano = opened.openInputPort(0);
            if (fromPiano == null) { close(); return; }
            fromPiano.connect(new Parser());
            Bundle p = info.getProperties();
            String product = p.getString(MidiDeviceInfo.PROPERTY_PRODUCT);
            if (product == null || product.isEmpty()) product = p.getString(MidiDeviceInfo.PROPERTY_NAME);
            name = product == null || product.isEmpty() ? "USB piano" : product;
            listener.onConnection(name);
        }, main);
    }

    private void close() {
        MidiInputPort in = toPiano;
        toPiano = null;
        try { if (in != null) in.close(); } catch (IOException ignored) { }
        try { if (fromPiano != null) fromPiano.close(); } catch (IOException ignored) { }
        try { if (device != null) device.close(); } catch (IOException ignored) { }
        fromPiano = null;
        device = null;
        openingId = -1;
        if (!name.isEmpty()) { name = ""; listener.onConnection(""); }
    }

    void send(int status, int d1, int d2) {
        MidiInputPort port = toPiano;
        if (port == null) return;
        byte[] m = {(byte) status, (byte) d1, (byte) d2};
        try { port.send(m, 0, 3); } catch (IOException ignored) { }
    }

    /** Turns the raw byte stream into note messages (handles running status, clock and sysex). */
    private final class Parser extends MidiReceiver {
        private int status, first = -1;

        @Override public void onSend(byte[] data, int offset, int count, long timestamp) {
            for (int i = offset; i < offset + count; i++) {
                int b = data[i] & 0xFF;
                if (b >= 0xF8) continue;
                if (b >= 0x80) { status = b < 0xF0 ? b : 0; first = -1; continue; }
                if (status == 0) continue;
                int kind = status & 0xF0;
                if (kind == 0xC0 || kind == 0xD0) continue;
                if (first < 0) { first = b; continue; }
                if (kind == 0x90 || kind == 0x80) {
                    boolean on = kind == 0x90 && b > 0;
                    listener.onNote(on ? 0x90 : 0x80, first, b, timestamp > 0 ? timestamp : System.nanoTime());
                }
                first = -1;
            }
        }
    }
}
