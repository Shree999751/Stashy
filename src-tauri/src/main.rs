// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::net::TcpListener;

fn main() {
    // Single instance guard: prevent multiple conflicting transparent overlay instances
    let _instance_guard = match TcpListener::bind("127.0.0.1:47923") {
        Ok(listener) => listener,
        Err(_) => {
            // Another instance is already running; exit immediately
            return;
        }
    };

    stashy_lib::run();
}
