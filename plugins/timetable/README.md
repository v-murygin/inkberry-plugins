# Timetable

The lessons of today with their times and rooms. After the last one, those of the next school day. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![Tomorrow from 8:00 until 13:20 in large letters, and six lessons with their rooms](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Timetable under **More plugins** and press **Install**.

## What it asks

It asks nobody. The timetable stays on your board.

## What you can set

- **Whose:** a name or a class for the top of the page. It can stay empty.
- **When the lessons begin:** one time for each lesson, with commas, the same for all days: `8:00, 8:50, 9:55`. With the ends as well, `8:00-8:45, 8:50-9:35`, the page also says when school is over. Write the afternoon as `14:00` or as `2:00 PM`. Without any times the lessons have numbers.
- **The days:** the lessons of each day in their order, with commas. What stands in brackets is the room.

  ```
  Maths (204), English (112), PE, PE, Biology (Lab 1)
  ```

  - For a free lesson write `-`, so that the times of the others stay right: `-, -, Maths`.
  - A lesson with a time of its own has it in front: `Maths, English, 14:00-15:30 Choir`.
  - Leave a day without school empty.
- **Weeks A and B:** choose any day in a week A if they alternate. Then `Art / Music` is Art in week A and Music in week B, and `Art / -` is only in week A. Leave it empty if all weeks are the same.

The page shows up to ten lessons. Without the end of the last lesson, the plugin counts 45 minutes for it; without any times, school is over at 15:00. It knows no holidays: switch it off for them.

You can add it several times, one for each child.

## Licence

MIT, see [LICENSE](LICENSE).
