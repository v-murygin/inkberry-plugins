# Security

## Report a plugin or a hole

Please do not open an issue: issues are public. On the page of this project on GitHub, open **Security and quality** and press **Report a vulnerability**. Only the maintainers see such a report, and the answer comes in the same place.

Say which plugin it is, what somebody could do with it and how to see it. Leave out your own keys and addresses. This is a small project without a paid team, so no time for an answer is promised.

A hole in the program belongs to [Inkberry](https://github.com/v-murygin/inkberry/blob/main/SECURITY.md). That page also says how plugins are shut in and what that does not protect.

## What we do

- **People read every version** before it gets into the store: whom it asks, what it sends there, and every line of a script. That is no promise that a plugin is safe.
- **Boards install only the files that were read.** The list names a commit and the hash of the files, and a board refuses others.
- **Nothing updates by itself.** A version that wants more than the one before has to be allowed on the phone.
- **A harmful plugin is withdrawn.** It goes, its link and hash go into `withdrawn.json`, nobody can install it any more, and whoever has it reads the warning. Boards look about once a day, and nothing is deleted from them.
