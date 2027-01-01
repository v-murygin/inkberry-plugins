# Tasks for Todoist

What is to do today, from Todoist: the first task in large letters, and the next ones below it. Overdue tasks come first. A plugin for [Inkberry](https://github.com/v-murygin/inkberry). It is not created by, affiliated with, or supported by Todoist.

![An overdue task in large letters, and four more with their times](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Tasks for Todoist under **More plugins** and press **Install**.

## What it asks

- `api.todoist.com`, Todoist itself: the open tasks of your filter, every 15 minutes. It gets your API token and the filter, and learns the internet address of your home.

The plugin only reads. It ticks nothing off and changes nothing.

## What you can set

- **API token:** in Todoist, open the settings, then **Integrations**, **Developer**, **Copy API token**. Whoever has it can read and change all your tasks, so give it to nobody else. **Issue a new API token** in the same place ends the old one.
- **Filter:** which tasks you want to see, written as [filters in Todoist](https://www.todoist.com/help/articles/introduction-to-filters-V98wIH) are, with the English words. Without a change it is `today | overdue`. For a project write `#Work`, for the tasks of a week `7 days`, for a label `@shopping`. You can join them: `(today | overdue) & #Work`. Filters with a comma do not work.

You can add it several times, each with a filter of its own.

The tasks stand in the order of their days and times. Those of a day without a time come after the others, the most urgent first.

## Not tried yet

It was written from the documentation of Todoist and tried with made-up answers, not with a real account.

## Licence

MIT, see [LICENSE](LICENSE). Todoist is a trademark of its owner.
