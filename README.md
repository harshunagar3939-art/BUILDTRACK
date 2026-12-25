# BUILDTRACK

Simple full-stack construction project manager (React + Express + MongoDB Atlas).

## Folder Structure
- `frontend/` — React + Vite app (`http://localhost:5173`)
- `backend/` — Express + Mongoose API (`http://localhost:5001`)
- `start-all.bat` — Double-click to run both backend and frontend together

## MongoDB Atlas Setup (One-Time)
1. Open `backend/.env`
2. Replace `<password>` with your `harshwork7600_db_user` password:
   ```env
   PORT=5001
   MONGO_URI=mongodb+srv://harshwork7600_db_user:<password>@cluster0.1bw04y6.mongodb.net/buildtrack?retryWrites=true&w=majority
   ```
3. Save the file (`Ctrl + S`).

## Run Manually
- Backend: `cd backend` -> `npm.cmd run dev`
- Frontend: `cd frontend` -> `npm.cmd run dev`

When MongoDB connects, the header badge automatically switches from **Local Mode / DB Pending** to **MongoDB Live**.
