/* Start once every part is loaded. */
(document.fonts ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 800))]) : Promise.resolve()).then(() => { applyMotion(); window.tellAndroidSafe = tellAndroid; tellAndroid(); still.addEventListener('change', applyMotion); go('today'); });
