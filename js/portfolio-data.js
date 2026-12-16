/*
  PORTFOLIO DATA

  DISCORD cards only need an invite link. The server name, icon and member
  count are fetched automatically, and the cards are ranked by members
  (most first).
    invite - a permanent invite link (https://discord.gg/xxxx)
    roles  - role tags, e.g. ["Moderator", "Admin"]
    link   - optional, defaults to the invite link

  ROBLOX cards only need a placeId. The name, icon and visits are fetched
  automatically, and the cards are ranked by visits (most first).
    placeId - the number in the game's URL
    roles   - role tags, e.g. ["Developer", "Tester"]
    link    - optional, defaults to the game's Roblox page
*/
const portfolio = {
  discord: [
    { invite: "https://discord.gg/deadrails", roles: ["Moderator"] },
    { invite: "https://discord.gg/SsHHEswzUP", roles: ["Trial Mod"] },
    { invite: "https://discord.gg/X4BhUWeEZp", roles: ["Ex-Mod"] },
    { invite: "https://discord.gg/hMBxxjKCG9", roles: ["Admin"] },
    { invite: "https://discord.gg/fuZD7RqExB", roles: ["Admin","Manager"] },
  ],
  roblox: [
    { placeId: "126884695634066", roles: ["Tester"] },
    { placeId: "119958473240233", roles: ["Tester"] },
    { placeId: "79546208627805", roles: ["Tester"] },
    { placeId: "116495829188952", roles: ["Tester"] },
    { placeId: "102054284786904", roles: ["Tester"] },
    { placeId: "138381251771774", roles: ["Tester"] },
    { placeId: "78724049937437", roles: ["Tester"] },
    { placeId: "89490838554710", roles: ["Tester"] },
    { placeId: "119715129239364", roles: ["Tester"] },
    { placeId: "85165894169093", roles: ["Tester"] },
    { placeId: "127829441663442", roles: ["Tester"] },
    { placeId: "80140153393811", roles: ["Tester"] },
    { placeId: "128734226473807", roles: ["Tester"] },
    { placeId: "75814776660456", roles: ["Tester"] },
    { placeId: "85626400905145", roles: ["Tester"] },
    { placeId: "78371531149587", roles: ["Tester"] },
    { placeId: "114438557191625", roles: ["Tester"] },
    { placeId: "74595134564362", roles: ["Tester"] },
    { placeId: "85479276607714", roles: ["Tester"] },
    { placeId: "85154310901185", roles: ["Tester"] },
    { placeId: "134617829197967", roles: ["Tester"] },
    { placeId: "135464400227494", roles: ["Tester"] },
    { placeId: "82648824453490", roles: ["Tester"] },
    { placeId: "72684557533761", roles: ["Tester"] },
  ],
};
