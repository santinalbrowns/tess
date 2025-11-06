#![cfg_attr(
    all(not(debug_assertions), target_os = "windows"),
    windows_subsystem = "windows"
)]

use tauri::Manager;

use std::io::BufReader;

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            // listen to the `event-name` (emitted on any window)
            app.listen_global("click", |_event| {
                let (_stream, handle) =
                    rodio::OutputStream::try_default().expect("Something went wrong");
                let sink = rodio::Sink::try_new(&handle).expect("Something went wrong");

                let file = std::fs::File::open("click.wav").expect("Something went wrong");
                sink.append(
                    rodio::Decoder::new(BufReader::new(file)).expect("Something went wrong"),
                );

                sink.set_volume(0.3);

                sink.sleep_until_end()
            });

            //app.unlisten(id);

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
