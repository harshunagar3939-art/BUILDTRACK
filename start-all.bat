@echo off
title BUILDTRACK Starter
echo Starting BUILDTRACK Backend (Port 5001)...
start "BUILDTRACK Backend" cmd /k "cd /d D:\DEVLOPMENT\BUILD\BUILDTRACK\backend && npm.cmd run dev"
echo Starting BUILDTRACK Frontend (Port 5173)...
start "BUILDTRACK Frontend" cmd /k "cd /d D:\DEVLOPMENT\BUILD\BUILDTRACK\frontend && npm.cmd run dev"
echo Done! Open http://localhost:5173 in your browser.
