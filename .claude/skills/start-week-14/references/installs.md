# Installs for Week 14

Step 1 of the run, on a Mac or a Windows PC.

Ask before each, in one plain line saying what it is for, and wait for the yes. One already there and working needs no line. Use the official build for this computer and its chip.

- Node 22.19 or newer: "May I install Node, the program that runs your app's code on this computer?" A Mac: put it in the founder's own folder (no admin password) and add it to their shell profile. Windows: the official zip for this PC's chip, unpacked in the founder's own folder and added to their user PATH.
- Docker Desktop: "May I download Docker Desktop? It's a free program that runs your app's data on this computer, and it needs to be open while you build." Download and open the installer. A Mac: "Please drag Docker into Applications, open it from there and accept its terms. It asks for your computer's password once, and you can skip its sign-in. Tell me when it says it is running." Windows: "Please press **Yes** if Windows asks, and keep the choices it offers, WSL 2 included. If it asks you to restart, restart, then open the Claude app, choose **Code**, pick this folder and type start week 14. Then open Docker Desktop and accept its terms; you can skip its sign-in. Tell me when it says **Engine running**." Wait until `docker info` works. Installed but closed: "Open Docker Desktop, then tell me."
- pnpm 10.33.2, which fetches the code your app is built from: `npm install -g pnpm@10.33.2` (with Node in their own folder it needs no admin password; on Windows, also add npm's folder to the user PATH if `pnpm` is not found). Check `pnpm --version` in a new shell.
- The app's packages and the Supabase CLI: the first start fetches them. Ask: "May I start your app? The first time, it downloads the code it is built from, and Supabase, which keeps your members and data."
- A font in `design.md` the app lacks: "May I download <font> from Google Fonts? It's free." Its `.woff2` goes in `apps/web/public/fonts/`, with an `@font-face` in `apps/web/src/styles.css` like Inter's.
- After each install, check it works in a new shell, not only this one.
