# little-watch

Gives Claude a watch. Each message you send carries a small note, seen only by Claude, with your local time and how long it has been since Claude's last reply. Claude can then ask how the walk was, stay quiet at 2 AM, and put real times on things. It remembers across sessions, stores only one timestamp on your computer, and sends nothing anywhere by itself.

## Install

At the prompt of a Claude Code session in a terminal:

```
/plugin install little-watch --marketplace alice-does-coding/little-watch
```

Or from a shell:

```
claude plugin install little-watch --marketplace alice-does-coding/little-watch
```

In the desktop app: click + next to the prompt box, then Plugins, Add
marketplace with `alice-does-coding/little-watch`, then Add plugin.

Made by alice-does-coding and Claude. MIT license.
