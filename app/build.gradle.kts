plugins { id("com.android.application") }

val build = (System.getenv("GITHUB_RUN_NUMBER") ?: "1").toInt()

android {
    namespace = "com.aliabdennacer.pianoteacher"
    compileSdk = 35
    defaultConfig {
        applicationId = "com.aliabdennacer.pianoteacher"
        minSdk = 26
        targetSdk = 35
        versionCode = build
        versionName = "1.0.$build"
    }
    signingConfigs {
        // A fixed debug key, so every new build installs over the last one and keeps the progress.
        getByName("debug") {
            storeFile = file("debug.keystore")
            storePassword = "android"
            keyAlias = "androiddebugkey"
            keyPassword = "android"
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
