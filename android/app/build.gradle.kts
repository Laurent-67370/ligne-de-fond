plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// Same number in the game's home menu and in the APK: both come from src/version.js.
val version = Regex("VERSION = '([^']+)', BUILD = (\\d+)").find(rootProject.projectDir.parentFile.resolve("src/version.js").readText())!!.groupValues

android {
    namespace = "com.lignedefond.game"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.lignedefond.game"
        minSdk = 26
        targetSdk = 35
        versionCode = version[2].toInt()
        versionName = version[1]
    }

    // The private key never enters the repository: the CI hands it over from the SIGNING_KEY secret.
    val keyFile = System.getenv("KEYSTORE_FILE")?.takeIf { it.isNotBlank() }
    if (keyFile != null) signingConfigs.create("fixed") {
        storeFile = file(keyFile)
        storeType = "PKCS12"
        storePassword = System.getenv("KEYSTORE_PASSWORD")
        keyAlias = "ligne"
        keyPassword = System.getenv("KEYSTORE_PASSWORD")
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            // Without the key (local builds, forks) the debug key still gives an installable APK.
            signingConfig = signingConfigs.getByName(if (keyFile != null) "fixed" else "debug")
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
    sourceSets["main"].assets.srcDirs(layout.buildDirectory.dir("generated/gameAssets"))
}

// The game itself lives one level up (index.html, src/, vendor/). It is
// copied into the APK's assets at build time so there is a single source.
val copyGame by tasks.registering(Copy::class) {
    from(rootProject.projectDir.parentFile) {
        include("index.html", "style.css", "icon.svg", "src/**", "vendor/**", "assets/**")
    }
    into(layout.buildDirectory.dir("generated/gameAssets/game"))
}
tasks.named("preBuild") { dependsOn(copyGame) }

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.webkit:webkit:1.12.1")
}
