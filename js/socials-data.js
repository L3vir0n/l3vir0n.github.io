/*
  SOCIALS & TIMEZONE
  One entry per social link. They show in this order under your bio.

  label    - text next to the icon
  icon     - image in assets/icons/
  link     - where clicking goes (leave "" for no link yet)
  username - what the name at the top changes to when you hover it
*/
const socials = {
  discord:   { label: "Discord",   icon: "assets/icons/discord.svg",   link: "https://discord.com/users/1181851467758440529", username: "@l3vir0n" },
  roblox:    { label: "Roblox",    icon: "assets/icons/roblox.svg",    link: "https://www.roblox.com/users/1883088136/profile", username: "@Itz_V1ron" },
  instagram: { label: "Instagram", icon: "assets/icons/instagram.svg", link: "", username: "WIP" },
  twitter:   { label: "Twitter",   icon: "assets/icons/x.svg",         link: "", username: "WIP" },
};

/*
  TIMEZONE
  text   - what is shown normally (hiding the real place)
  offset - hours from UTC, e.g. 8 for UTC+8 (use 5.5 for UTC+5:30)
  Hovering it shows the current time in that offset.
*/
const timezone = { label: "Timezone", text: "Somewhere", offset: 8 };
