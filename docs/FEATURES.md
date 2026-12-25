# StreamoScope — features in detail

The short list is in the [main README](../README.md#-what-you-can-see). This page is for those who read the fine print before it reads them.

## ⏳ Cards wait for your first stream

Plugins often introduce their streams to OBS only when they start, so until something goes live in this OBS session the dock shows one short note instead of a half-complete set of empty cards. obs-multi-rtmp is the exception: the bridge reads its targets from the profile, so their cards are there from the start, empty and signed with the names you gave them, and the first start fills them. Targets switched off in the plugin get no card. Edit a target mid-stream (a new server, a new key, New Socket Loop) and it keeps its one card: the running stream carries on there, and the new settings kick in on the next start. After that, every stream OBS knows about keeps its card while offline: platform, source and place in your order, plus a short note instead of a wall of zeros. Go live again and the same card fills with stats.

## 🔌 OBS drops off, the graph stays

If the dock loses OBS mid-stream (WebSocket hiccup, OBS restarting), the cards stay where they were. The numbers turn into dashes, since the dock no longer knows them, and the bitrate graph keeps scrolling with an empty stretch where the data should be. Once OBS answers again, the line picks up after the gap, and the encoding and rendering counters on the OBS card carry on from the stream start instead of counting from zero (unless you restarted the stream in the meantime, then they start over, as they should). A gap is not a zero: your stream may well have been fine all along. Changing the port or password, or switching mocks, still starts the cards from scratch.

## 🪞 One key, two streams

If a plugin target streams with the same key as the main OBS stream, its card says so. Either the platform gets two streams on one key and they trip over each other, or the main stream was copied into the plugin by mistake. Only the keys are compared, so a different server of the same platform doesn't hide the copy (Twitch on **Auto** in OBS, an address typed into the plugin). Two plugin targets sharing one key get a warning too, on one of the two cards, naming the other. obs-multi-rtmp targets get the warning before they start, other plugins once they go live. Needs the bridge.

## 🚨 Trouble you can't miss

When a value gets its red advice icon (dropped frames, network congestion, an overloaded encoder, rendering lag), the value itself turns red and blinks for a few seconds, then stays red until the trouble passes. Glance away mid-stream and it is still red when you look back. Hover anywhere on the value, icon included, for what to do about it. With animations turned off in Windows, the value turns red without blinking.

Other rows turn red when they hit their limit: CPU from 90%, GPU from 95%, GPU encoder from 90%, system memory from 90% taken, dropped frames from 1% of the whole stream (only after its first 5 minutes, so one hiccup right after going live does not paint the row red), and the congestion number with its bar from 40%. These change slowly or jump around for harmless reasons, so they don't blink. The two that mean viewers are about to see stutter blink like an advice value: frame time once it reaches the length of a frame (16.7 ms at 60 FPS), and the "+N per minute" of rendering and encoding lag from 0.5% of the minute's frames. Below the limits the colours stay out of your way.

## 🧲 Your streams, your order

Drag a stream card by its header (the dotted handle shows up once there are two cards to sort) and the dock remembers where you put it. Until you do, the main OBS stream comes first. Changed your mind? Drag them back.

## 👓 Only what you read

**Settings → Display** has a switch for the stream cards and one for the OBS and PC card, and under each switch a checkbox for every row of those cards (the big bitrate number and its graph count as one row, and so does the status label in the header). Not into OBS health today? Switch the OBS and PC card off. Untick what you never look at and the cards shrink to match, down to a bare header; to hide the cards themselves, use their switch. Rows added in future versions show up ticked.

One card too many? Click the × in its top right corner. A toast with **Bring back** stays for a few seconds in case the click was a slip. Hidden stream cards are listed under the stream cards switch in **Settings → Display**, each with its own **Bring back**; the × on the OBS and PC card simply turns its switch off. A hidden stream keeps counting towards **Total upload**, and a hidden card stays hidden even if its stream drops, so bring it back when you want to watch it. Change the stream's key or server and the dock sees a new card, shown again.

Got carried away with the scissors? **Reset view settings** at the bottom of **Settings → Display** turns both switches back on, ticks every row and brings back every hidden card in one click. Language, colors and card order stay as they are.

## 📖 Help without leaving OBS

**Settings → About → How to use StreamoScope** opens a guide to every row of every card (or click **More** in any row's **?** hint to land right on that row's part): what it counts, what is good and what is bad, with example values drawn by the same components as the real cards, and the same coloured status and source tags. A short list of what to check when the stream lags and how to tame the dock itself closes it. Sections open one at a time and slide into place, so you don't lose the line you were reading. It speaks all the dock's languages.

## 📺 Platforms

The dock knows 27 platforms by name and colour: YouTube, Twitch, Kick, TikTok, Instagram, Facebook, X, Rumble, Steam, Trovo, W.TV, Rutube, VK Video Live, VK Video, OK, Boosty, GoodGame, Telegram, CHZZK, SOOP, Bilibili, niconico, Nimo TV, Picarto, Piczel.tv, Mixcloud and Vaughn Live. Any other destination still gets its card, titled with the service name or server host, and unrecognized plugin outputs can appear as **Plugin**.

VK Video, OK and Boosty share ingest servers. There only the stream key tells them apart, and the dock never reads it. An obs-multi-rtmp target named after one of them (VK, ВК, OK, Boosty and the like) gets that platform. Any other card on those servers asks **Which platform?** right in its header and remembers the answer until its key changes (outside obs-multi-rtmp, a new server counts too); a guess from the target name can be overruled the same way.

## 🎨 Dressed like your OBS

The dock takes its colours from the OBS theme: Yami and its styles, Light, or a theme you installed yourself. The **Font Size** from OBS's own **Settings → Appearance** carries over too. Pick another theme or font size in OBS and the dock follows within a second. Where an OBS colour would be hard to read in a dock (a near-black accent, a neon platform colour on a light background), the dock shifts it just enough to read; a theme whose text is hard to read on its own background gets the dock's own colours instead. If a theme still looks off in the dock, **Display → Colors** in the dock's own settings (the gear icon) switches to the dock's own dark or light colours. Needs the bridge and OBS 30 or newer; OBS 28 and 29 only tell the dock light from dark.
