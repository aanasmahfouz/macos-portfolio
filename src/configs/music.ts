import type { MusicData } from "~/types";

export const playlist: MusicData[] = [
  {
    id: "1",
    title: "Tom's Diner (Cover)",
    artist: "AnnenMayKantereit x Giant Rooks",
    album: "Tom's Diner - Single",
    cover: "/music/covers/01-toms-diner.jpg",
    audio: "/music/tracks/01-toms-diner-cover.mp3"
  },
  {
    id: "2",
    title: "Lovesong",
    artist: "Adele",
    album: "21",
    cover: "/music/covers/02-lovesong.jpg",
    audio: "/music/tracks/02-adele-lovesong.mp3"
  },
  {
    id: "3",
    title: "I Will Survive",
    artist: "Gloria Gaynor",
    album: "Love Tracks",
    cover: "/music/covers/03-i-will-survive.jpg",
    audio: "/music/tracks/03-gloria-gaynor-i-will-survive.mp3"
  },
  {
    id: "4",
    title: "Hayloft II",
    artist: "Mother Mother",
    album: "Inside (Deluxe)",
    cover: "/music/covers/04-hayloft-ii.jpg",
    audio: "/music/tracks/04-mother-mother-hayloft-ii.mp3"
  },
  {
    id: "5",
    title: "MAMMAMIA",
    artist: "Måneskin",
    album: "MAMMAMIA - Single",
    cover: "/music/covers/05-mammamia.jpg",
    audio: "/music/tracks/05-maneskin-mammamia.mp3"
  },
  {
    id: "6",
    title: "OFF MY FACE",
    artist: "Måneskin",
    album: "RUSH! (ARE U COMING?)",
    cover: "/music/covers/06-off-my-face.jpg",
    audio: "/music/tracks/06-maneskin-off-my-face.mp3"
  },
  {
    id: "7",
    title: "Loser",
    artist: "Tame Impala",
    album: "Deadbeat",
    cover: "/music/covers/07-loser.jpg",
    audio: "/music/tracks/07-tame-impala-loser.mp3"
  },
  {
    id: "8",
    title: "Zombie (Alt. Version)",
    artist: "The Cranberries",
    album: "No Need to Argue",
    cover: "/music/covers/08-zombie.jpg",
    audio: "/music/tracks/08-the-cranberries-zombie.mp3"
  }
];

const music: MusicData = playlist[0];

export default music;
