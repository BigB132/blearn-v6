# Blearn v6

![Landing Page](./screenshots/landing.png)  

A tool for students packed with many features. 
For example students will be able to enter their homeworks into the homework module and they will get a notification when the homework is about to be overdue.

## Current state

As of now there are only the auth routes & the subject + schedule (wip) page.  
The subjects page is accessible through /subjects. You can create, edit and remove subjects. You can give each subject a name, a color and a teacher.  
The schedule page (/schedule) is unfinished, but works fundamentally: You can enter your subjects and create a timetable with it. Saving only works partially and deleting just doesn't ;).

The register page:

![register page](./screenshots/register.png)  
This is where people register. The credentials are getting sent to the server, which runs some checks and and returns a userId.

![verification page](./screenshots/verification.png)  
The user will receive an email with a 6 digit verification code, which they have to enter here.

![login page](./screenshots/login.png)  
If a user is already registered, they can log in at here.

## Run it yourself!

To run blearn yourself, node.js needs to be installed.  
Simply download this repo, open a terminal in the main folder and install the dependencies:
```
npm install
```

Once done, you can just start it:
```
node .
```

## Notes

I made this a few times now, but I almost always made it with like 95% AI and never actually finished it (except [blearn v2](https://github.com/BigB132/blearn-v2))

This project may take 3-4 weeks  
Features I want to add:  

- [x] Authentication  
- [ ] Dashboard  
- [x] Subjects  
- [x] Schedule  
- [WIP] Homeworks (with notifications 1d before due)  
- [ ] Learn Path Generator (using AI) 
- [ ] Vocabulary learning tool with flash cards (you can scan vocab pages and AI will turn it into the flash cards)  
