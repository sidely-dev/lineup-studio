cd lineup-studio
npm run dev

cd frontend 
npm run dev

cd "C:\Users\HAPPY OMPILE\Downloads\PASSION PROJECTS\Web-Dev-Projects"
git status


git add "LineUP Studio/"
git commit -m "feat(lineup-studio): push pitch, player tokens, and formation switcher"
git push origin main

echo "# lineup-studio" >> README.md
git init
git add README.md
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/sidely-dev/lineup-studio.git
git push -u origin main



git status	Before doing anything — shows which files you modified or created.
git checkout -b feat/name	Start of a new Sprint/task — creates and switches to a safe feature branch.
git add .	Ready to save — stages all your saved changes for a commit.
git commit -m "feat: ..."	Save a checkpoint — records a snapshot with a clear message (feat:, fix:, chore:).
git push -u origin feat/name	Upload your branch — pushes your feature branch to GitHub to open a Pull Request.
git checkout main	After merging a PR — switches back to your main branch locally.
git pull origin main	Sync your local main — downloads the merged changes from GitHub.
git log --oneline -n 5	Check history — views your last 5 commits cleanly.

Back up your work-in-progress to your branch: Even if the feature isn't finished yet, push your progress so it is safely backed up on GitHub:powershell
git add .
git commit -m "wip(sprint-1): save replay progress"
git push origin "1-sprint-1-build-keyframe-replay-rewind-timeline-ui"


Start-of-Next-Session Routine (When You Reopen VS Code)

1. Open your lineup-studio folder in VS Code.
2. Check your branch & pull any updates (Terminal 1 - Root):powershell
git status
Use code with caution.
(If git status already says On branch <your-branch-name>, you're good to go! Only use git checkout <your-branch-name>—without -b—if you ever need to switch back from main.)
3. Restart your local dev server (Terminal 2 - frontend):powershell
cd frontend
npm run dev
Use code with caution.


1. Stage and commit any leftover changes shown by git status -sb:
powershell

git add .
git commit -m "chore: sync this week's lineup-studio progress"

3. Fetch remote state and push whichever branch you are currently on:
powershell

git fetch origin
git push -u origin HEAD