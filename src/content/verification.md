## Run outcomes

GoHarness reports the outcome separately from the model's reply.

| Outcome | What it means |
| --- | --- |
| Verified | The check you configured passed after the last change. |
| Checked | A check the model chose passed after the last change. The record says what it showed. |
| Unverified | Files changed, but no check of what they do passed, or GoHarness could not track every change. |
| No changes | The run ended without changing a file. |
| Failed verification | The check you configured still failed after the repair attempts you allowed. |

A test, explicit assertion or program run counts as a check. A build, lint or type check alone does not, because it shows that the code compiles, not that it works. `ls`, `git status` and `echo "go test"` do not count either. Nor does a test run that reports it ran no tests. Checked means that something passed, not that the work is right: in our benchmark, many checked runs still failed the grader. [Outcomes and evidence](https://github.com/GoHarness-dev/goh/blob/v1.4.1/docs/USER_GUIDE.md#headless-cli)

## Use your own check

Name a command in your user configuration and GoHarness runs it after changes. If it fails, the model sees the output and gets the number of repair attempts you set. You can also limit time, tool calls and tokens for a run. [Verification and budgets](https://github.com/GoHarness-dev/goh/blob/v1.4.1/docs/USER_GUIDE.md#verification-and-budgets)

```json
{
  "verify": {
    "command": "go test ./...",
    "repair_attempts": 1
  }
}
```

## Access settings

| Level | What runs without asking |
| --- | --- |
| Ask | Reading and searching. |
| Auto-edit | Also edits inside the project, and commands that only read, in a read-only sandbox. |
| Auto | Also every other command started in the project, inside the sandbox. |
| Full access | Everything, with no sandbox. |

On every level except Full access, web requests and MCP calls ask first. Rules you write to ask or deny apply on every level, and GoHarness always asks before a call that keeps repeating. When you approve something, you can approve it once, for the session, or for all similar actions. [Access levels](https://github.com/GoHarness-dev/goh/blob/v1.4.1/docs/USER_GUIDE.md#access-levels)

## Sandbox

The sandbox limits what a running command can reach. It can write to the project, temporary folders and paths you list. It cannot read GoHarness's own keys, settings or sessions.

| System | Sandbox |
| --- | --- |
| macOS | Uses `sandbox-exec`. |
| Linux | Uses Landlock, from kernel 5.13. Blocking the network needs kernel 6.7. |
| Windows | None. On Auto-edit and Auto, GoHarness asks before each command. |

The sandbox covers shell commands, background jobs and formatters. MCP servers, language servers and hooks run outside it. [Sandbox details](https://github.com/GoHarness-dev/goh/blob/v1.4.1/docs/USER_GUIDE.md#shell-sandbox)

## File protections

The built-in file tools work inside the project you opened. Before an edit, GoHarness checks that the file is the same one the model read, and that the text to replace matches one place. Built-in edits cannot write to `.git`. A file you deny is hidden from reads, searches and attachments. [File rules](https://github.com/GoHarness-dev/goh/blob/v1.4.1/docs/USER_GUIDE.md#file-rules) · [File editing](https://github.com/GoHarness-dev/goh/blob/v1.4.1/docs/USER_GUIDE.md#file-editing)

## What stays on your machine

GoHarness, its session journals and its tools run on your machine. Your prompts, and the files, tool output and conversation they need, go to the model provider you connect. With Ollama on your own machine, they stay there. Web tools and remote MCP servers contact their own services.

Transcripts and exports can contain your code and are not redacted, so read them before you share them. [Sessions and exports](https://github.com/GoHarness-dev/goh/blob/v1.4.1/docs/USER_GUIDE.md#sessions-and-recovery) · [Credentials](https://github.com/GoHarness-dev/goh/blob/v1.4.1/docs/USER_GUIDE.md#credentials)
