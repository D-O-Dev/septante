@echo off
rem Ouvre l application dans sa propre fenetre, sans Internet.
set "F=%~dp0app\index.html"
start "" msedge --app="file:///%F:\=/%" || start "" "%F%"
