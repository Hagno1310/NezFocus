// Spec 02 S-HOME-01 `system-messages` (CR-20 #3): the deadline reminder line in a channel.
const TITLE_MAX = 60;
const NAMES_MAX = 3;

// The task's name cut at a word boundary, 60 characters at most, then "…".
export function cutTitle(title: string) {
  if (title.length <= TITLE_MAX) return title;
  const cut = title.slice(0, TITLE_MAX + 1);
  const space = cut.lastIndexOf(' ');
  return `${(space > 0 ? cut.slice(0, space) : cut.slice(0, TITLE_MAX)).trimEnd()}…`;
}

// "bạn, Bình, Chi và 4 người khác": the viewer first, three names, then the count.
export function reminderPeople(
  userIds: readonly string[],
  meId: string | null,
) {
  const ordered =
    meId && userIds.includes(meId)
      ? [meId, ...userIds.filter((id) => id !== meId)]
      : [...userIds];
  return {
    ids: ordered.slice(0, NAMES_MAX),
    more: Math.max(0, ordered.length - NAMES_MAX),
  };
}
