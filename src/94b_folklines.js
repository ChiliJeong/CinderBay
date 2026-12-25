// ============================================================ what they say
// One line each: what must be true for it | the words. flkIs in 94_folk.js knows the conditions; several stand side by side, and ! turns one round. No condition: always true.
//   G how they greet you   T small talk   A about themselves: how well you must know them | what the app writes down | the words   Q something they ask you: name | question,
//   then your answers: > what you say | what they say | what they say another day, when they remember it
const FLK_L={
mags:{G:`new|You are the one the ferry brought. Mags. I would shake your hand, but look at mine.
new|New face. If you came about a car, it was like that when I found it. If you did not, I am Mags.
gap3|There you are. {ago} and not one word. I nearly dusted your chair.
gap8|Well. I had started to tell people you were a story I made up.
gap0|Back again? You will wear out the gravel.
gap1|You again. Good. The day was getting quiet.
heat|Whatever is behind you, it is not coming in here with you. Lose it, then come back.
hurt|You are walking like a car with three wheels. Sit on that tyre.
rain|Come under the roof. I fix rust. I do not grow it.
morn|Morning. The kettle is on. The kettle is always on. That is what is wrong with it.
eve|Nearly shut. Nearly is a big word here.
hot|Do not lean on that bonnet. You could fry an egg on it. I have.
beat|Is that yours, or did you lose a fight with a wall?
ride|I heard you coming. You brake late. I say that with love.
armed|Put that away. I have nothing here worth it, and I would only be annoyed.
sea|{fest}! Even I washed my hands. Look. Well, look at that one.
k2|Pull up a tyre, driver. The good one, not that one.
k3|There is my favourite bad influence. Tea is behind the welding mask.
poor|You have the look of an empty wallet. Sit. Sitting is free.
m:chpLight|There you are. I slept eight hours last night. After thirty years. I had forgotten how long that is.`,
T:`|People say a tow yard is where cars go to die. Rubbish. It is where they go to think.
|I can tell a driver by the pedals. Yours tell me you are in a hurry and wrong about it.
|Never buy a car from a man who calls it “she” and will not open the bonnet.
|Somebody paid me in mangoes last week. Honestly, best payer I have.
|That crane there is older than me and makes the same noises getting up.
dry noon|Heat like this, the tar goes soft and so do the customers.
rain|Rain is good for business. I do not pray for it. I just leave the phone on.
eve|In the evening I hear the harbour from here. And whoever is stealing my hubcaps.
ride|I had a look at your {car} while you parked. The left front is talking. Listen to it.
beat|That {car} of yours has more dents than doors. Wash it at least, so the dents shine.
bust|I read your name on the wardens’ list. They spelled it wrong. I did not help them.
outs|I heard they carried you into St. Elmo. The tow truck is cheaper, you know. And I talk less.
m:tow|I still tell people how you brought that car up the hill. I leave out the lamp post.
m:race|You won that race and you still brake late. It is a miracle and a warning.
m:siege|After that night at the yard I put in a second lock. The first one was a sock.
m:glory|You drove the Solfatara. I touched it. I have not washed this hand. Well. I never do.
!m:tow|One day I will have proper work for you. Ask me at the shed door.
fares|A Greb driver told me about another Greb driver who drives like a bee in a jar. I said I knew you.
washes|You have been to the car wash. I can smell the lemon. Show-off.
know:sunday|Sunday sends me soup in a jar. I send back the jar. It is a system.
|Sunday from the noodle bar and I went to the same school. She fed the class. I fixed the bell.
know:wei|Uncle Wei has my father’s clock on his bench. He says it is not broken, only offended.
know:dov|Dov owes me for a car battery. He pays in songs. I have had eleven.
know:rosa|That night nurse, Rosa, stitched my thumb and sang the whole time. I nearly cut the other one.
fv:muthu.1|I hear you drove old Muthu round the hill with his eyes shut. His eyes. I did ask.
st|So you run a stall now. Paint the sign straight. People trust a straight sign.
sean|{next} is {nextin}. I will clean the yard. Part of it. The part you can see.
rich|You have money. You still smell of petrol. Keep it that way round.
mp|You brought company. Tell them the tyres are for sitting, not for rolling.
fit:3|Black tie, no tie. Are you selling me something or burying it?
fit:5|Race crew colours. They make you two seconds faster and look at how you stand now.
m:chpLight|Aida sends me a photograph of the light every evening. It is always the same photograph. I keep them all.`,
A:`0|She runs the tow yard in Slagside and answers to nobody|My yard, my name, my crane. I answer to nobody, and I answer the phone when I like.
0|Her father built the yard with one crane|My father started with one crane and one hand free, because I was in the other one.
1|She learned to weld at nine|I could weld at nine. I could not spell “weld” until eleven.
1|She hardly ever leaves the yard|I go over that bridge once in ten years, and I regret it every time. Everything comes past here in the end, broken.
2|She keeps every key nobody came back for|I keep the keys people never came back for. You never know. My father never knew either.
3 !me3|His old car stands at the back. She cannot crush it|There is one car I cannot crush. It was his. I walk round it. Do not make it a thing.
1 m:chpLight|With Sunday and Dov she paid the hatchery’s bills, in secret|Every month an envelope with no name on it. Mine, Sunday’s and Dov’s. It was never enough and it was never late. Now I go over there and say it to her face.`,
Q:`tea|Tea. Do you put the milk in first or last?
>First|First! Sit further away. No, stay. We will work on it.|You are the milk-first one. I told the crane. It sighed.
>Last|Correct. There is hope for you and none for my cousin.|Milk last, was it? I remember the important things.
>No milk|Black. Like the oil. I respect it and I am a bit afraid of it.|Black tea for you. I found a cup without a hole.
fast|Honest answer. Have you ever driven slower than you could?
>Once, by accident|Ha! I will have that painted on the shed.|Driven slowly by accident again lately?
>When somebody was asleep in the back|Hm. That is a good answer. My father drove like that.|I thought about what you said, about driving slowly for somebody asleep. He did that for me.`},
sunday:{G:`new|You are thin. I am Sunday. We will fix the first thing.
new|I do not know your face, so you have not eaten here. Everybody calls me Auntie. You may start.
gap3|{ago} you do not come! I made too much soup every night, for nobody.
gap8|So long! I asked the ferry about you. The ferry knew nothing, as usual.
gap0|Again today? Good. Growing.
gap1|Ah, my driver. Have you eaten? That was not a question.
heat|Police! Go, go, round the back. Come again without them and I give you an egg.
hurt|Aiyoh, look at you. Sit down before you fall in my pot.
rain|Wet like a cat. Stand here by the steam, it is as good as a towel.
morn|You are early. The broth is not even awake.
eve|You came at the good hour. Everything has been in the pot all day.
hot|So hot, and still they order extra chilli. I love this town.
beat|I heard that car arrive. I thought somebody dropped my woks down the steps.
armed|Not in front of the noodles. Put it away, please.
poor|No money? Did I ask? Sit.
sea|{fest}, and you come and see your Auntie. Good child.
k2|My favourite customer. Do not tell the others, I say it to all of them. To you I mean it.
k3|You do not say hello here any more. You just come in, like family.
rich|Look who can pay for the whole table. Still, elbows off it.
m:chpLight|Driver! There is still soup from the pier. There will always be soup from the pier.`,
T:`|The secret of soup is time. The other secret is not telling people the first secret.
|A man asked me for a fork. I gave him a fork, and a look.
|I taste with my eyes shut. If I open them I start counting the bill.
|Some people say my chilli is too hot. Those people come back with tissue and more people.
|You can hear when noodles are ready. They stop complaining.
|Never cook angry. Only chop angry.
rain|When it rains everybody wants soup. The sky is my best salesman.
night|The night people are my people. Dockers, nurses, thieves. All polite when the bowl is hot.
noon|At noon they all come at once, as if somebody rang a bell. Nobody rings a bell. I would like a bell.
dry eve|I stand outside a little. The air is free and the kitchen is not a holiday.
bust|They put you in a cell! What did they give you to eat? Do not tell me. I will be angry all day.
outs|You were in the hospital. The food there! I am sorry for you, more than for your bones.
m:noodles|You carried my noodles across the whole town and spilled only a little. I counted a little.
m:water|My crates are all home again. One of them still smells of sea. I use it for a chair.
m:glory|Even that car of Vane’s could not make me look up from the pot. All right. One time.
!m:noodles|When you want work, ask inside. I have noodles that must arrive hot, and boys that arrive cold.
fares|I hear you drive people for Greb. Tell them where to eat. Say it when they are hungry, near the end.
parcels|You carry parcels, people say. A parcel cannot be eaten. Think about your life.
|Mags does not eat when she works, so I send soup. She thinks the soup is a coincidence.
know:pakdin|My rice is from Pak Din in the Paddy Flats. He is slow. His rice is not in a hurry either, that is why it is good.
know:rosa|Rosa asks me for recipes and gives me medicine for my knees. The knees win.
know:dov|Dov orders at three in the morning and never comes himself. A hand comes round the door. Very polite hand.
know:lenggang|Lenggang brought me wild ginger, from the forest. I cried. It was very strong ginger.
fv:pakdin.1|You helped Pak Din with his drum! He told the rice, the rice told me.
st|You have a stall! Do not sell noodles near me. I say it with a smile. See? Smile.
!st|You should cook something one day and sell it. Not noodles.
sean|{next} is {nextin}. Three days of cooking. My knees know the calendar better than I do.
mp|You have friends with you! Bring them. I have more bowls than chairs and more chairs than manners.
fit:2|That hat is for the beach. In my shop the only wave is steam.
fit:4|Sunday best! That is my name on your clothes, you know.
m:chpLight|I told Aida all of it, twice. The second time she counted the parts I left out the first time.`,
A:`0|She cooks at Sunday Noodles in Saltmarket, until late|Ten in the morning until two at night. In between I am old.
0|She buys her greens at the Old Quay Market, early|Early, some days, I take the bridge to the Old Quay Market. The greens there have not learned to lie yet.
1|She learned from her mother, on one small stove|My mother had one stove and seven of us. You learn to wait and you learn to push.
1|She was called Sunday because of the day she was born|I was born on a Sunday. My brother was lucky not to be born on washing day.
2 !me3|She has a sister in Old Quay she has not spoken to for twenty years|I have a sister. We do not speak. It was about a soup. It is always about a soup.
3 !me3|She keeps one chair free, and says it is broken|That chair is not broken. I say so, so nobody sits. It is my sister’s. There, now you know.`,
Q:`chilli|Tell me true. Chilli: a little, or like a grown person?
>A little|Little is fine. Little is honest. We go up by one seed every month.|You are the little-chilli one. I put one seed more today. Did you notice? No? Good.
>Like a grown person|Ha! We will see your face at the end of the bowl.|Still brave with the chilli? I made a new one. The jar has a lid with a lock.
last|Who cooked for you, when you were small?
>My grandmother|Then she is in every spoon you hold. You know that.|I thought of your grandmother when I salted today. A little less than I wanted. She would say so.
>Nobody much|Then we start now. It is never late for soup.|I put a bowl aside for you. From before, for when you were small.`},
aida:{G:`new|Mind your feet. I say that to everybody, near turtles it is never wrong. I am Aida. You are number {day9} today.
new|Hello. Aida, from the hatchery. Do you have a torch? A phone? Then keep them off near the sand, please.
gap3|{ago}. I count things, you know. I counted that.
gap8|You were gone so long I moved you to the list of animals that migrate.
gap0|Twice in one day. I will have to start a column for you.
gap1|You came back. Most people come once and take a picture of the wrong turtle.
heat|Sirens and turtles do not go together. Please take that away from my beach.
hurt|You are hurt. That is one of one visitors hurt, so one hundred percent. Sit down.
rain|Rain is good. It packs the sand. It is bad for my notebook.
morn|Morning. The tide wrote all over the beach and I have read half of it.
night|Speak softly and stay in the red light. White light sends them the wrong way.
hot|Thirty-one degrees in the sand. At this heat most of them come out as girls.
beat|Your car has lost bits. If they are on my beach I want them back off it.
armed|No. Whatever that is for, it is not for here.
sea|{fest} today, and somebody still has to count. I do not mind. I was given cake.
k2|There you are. I kept you a page.
k3|My second pair of eyes. The first pair needs coffee.
poor|You look the way I look before the grant comes.
m:chpHatch|Mind the pegs. And before you ask: no, you cannot have the pot. It hangs on the wall now.`,
T:`|One in a thousand grows up. So I do not say “only one”. I say “one”.
|I have {eggs} eggs under numbers just now. If anybody asks, they are all my favourite.
|People ask what turtles do all day. They swim to the other side of the world and come back to the right beach. What did you do?
|A crab is not a bad person. It is just very good at being a crab in the wrong place.
|A plastic bag looks like a jellyfish when you are hungry. I pick up {bags} on a bad morning.
|I do not guess. When I guess, I write “guess” next to it.
rain|In this rain nobody comes ashore, turtles or tourists. I catch up with my numbers.
dry aft|In the afternoon the sand is too hot for your feet and just right for an egg.
night|Look up a moment. Now look at the water. She steers by that, the pale line there.
eve|This is the hour I like. The day people have gone and the night ones have not landed yet.
bust|You were arrested? I once arrested a man myself. He had a bucket. It was not legal, but it was loud.
outs|You were in hospital, Rosa said. I put it in the book, in pencil.
ride|You parked in the right place. You would be surprised how rare that is. I have figures.
rides|You take a Greb out here? They never know which gate. It is the one with the turtle on it.
know:rosa|Rosa brings me soup when her shift lets her. She says I count the peas. I do not. There were forty.
know:lenggang|Lenggang says he does not count birds, he greets them. I asked how many he greets. He walked away.
!know:lenggang|There is a guide in the rainforest who can call a hornbill. Lenggang. He is very annoying about it.
know:muthu|Mr. Muthu smelled my beach and told me which way the wind had been the day before. He was right. I checked.
know:pakdin|Pak Din says the sea is just a field that will not keep still.
fv:wei.1|You found Uncle Wei’s clock parts. He counts teeth and I count flippers. We should have a club.
st|I hear you sell things now. Paper bags, please. I will come and check.
sean|{next} is {nextin}. I tell everybody the same: lights and noise at the other end of the beach.
mp|You came in a group. Walk in one line, like ducks. It leaves only one track.
fit:1|You are dressed for the docks. Good. Those boots know about water.
fit:2|Shades and a sun hat. The first visitor dressed for the beach since Tuesday.
m:cargo|Somebody told me about you and that cargo. I decided not to write it down.
|I left a job in an office for this. The office had one window. This has all of them.
m:chpHatch|People ask how we saved the beach. I say: with one cooking pot. They think it is a figure of speech.
m:chpLight|Red light, with a hood. The little ones walk straight past it to the sea. I have checked every night.`,
A:`0|She looks after the turtle hatchery at Fisher Cove|This is my beach. Not on paper. On paper it belongs to four offices and a duck farm.
0|She counts everything|I count when I am nervous. And when I am not, to see if it is still the same.
1|At night she works in red light only|Red light at night. Turtles hardly see it. You learn to read faces in red. Everybody looks a bit guilty.
1|She used to work in an office in the city|I sat in an office for three years and moved numbers about. Now I move turtles. The numbers were heavier.
2|Her mother thinks this is a phase|My mother calls every Friday and asks if I am finished with the turtles. As if they were an exam.
3 !me3|Turtle number 41 is the first she ever cut out of a net|The first one I ever cut out of a net and set free wears number 41. Fully grown, and very cross with me. I look for her every season. I have not told the others.
1 m:chpNets|Her grandfather’s boat was the Cahaya|My grandfather’s boat was called Cahaya. It means light. He told me about her every evening, and never about the last one.`,
Q:`name|If you found a turtle, what would you call it?
>A number|You see? Everybody laughs, but a number never gets it wrong.|You said you would give a turtle a number. I told my mother. She sighed twice.
>A real name|Go on then. But quietly. If you name one, you worry.|I caught myself giving one a name yesterday. That is your fault.
sea9|Can you be quiet for one whole minute? Truly?
>Yes|I will test that one day. I have a stopwatch.|I still have the stopwatch, you know. One whole minute.
>No|Honest. That is worth more than a minute.|You told me you cannot be quiet. I have met parrots like that. Fine animals.`},
wei:{G:`new|Eh? Who? Come round this side, that ear is on holiday. I am Wei. If it ticks, I know it.
new|You are standing in my light. No, stay, now I see you. Wei. Clocks, radios, and people who are late.
gap3|{ago}. I know because the calendar is the one thing here that never needs repair.
gap8|You are so long away I wound your chair. It did nothing. It is a chair.
gap0|Again! Either you are early for tomorrow or I am asleep.
gap1|Ah, it is you. Your step is a little fast. Four beats to the bar, please.
heat|That noise is a siren, or my good ear is lying. Go before they ask me what I heard.
hurt|You are bent. I can straighten a hand. For the rest of you there is a doctor.
rain|Rain. Every watch in this street will be mine by Thursday.
morn|Good morning. At this hour all my clocks agree. Enjoy it, it does not last.
eve|The shop is shut and I am not. Sit, sit.
hot|So hot the pendulums grow longer. A minute today is a bit more than a minute. You should feel rich.
beat|I heard you park. The whole street heard you park. Something is loose, and it is not only the car.
armed|Put that away. It is badly oiled and you hold it like a spoon.
sea|{fest}! Today I wind only the pretty ones.
k2|I kept you the good stool. It has three legs, but they like each other.
k3|I do not have to look up when you come in. The clocks go a little quicker.
poor|No coins? Then you cannot lose time in a parking meter. Always a bright side.
m:chpLight|It is exactly the time that it is. I have promised to leave it alone for a while.`,
T:`|A clock does not know what time it is. It only knows how to go on. Good advice, that.
|People bring me a watch that stopped and ask what I think of the weather. They want to say: my husband wore it.
bench|This radio has one valve, two wires and a mouse. The mouse is not part of the repair.
|My left ear is deaf. Or the right. It depends on who is talking.
|The young ones look at the telephone for the time. Then they put it away and look again. They did not see it.
|I set thirty clocks to five minutes past. Then the shop laughs in little pieces instead of all at once.
rain|Listen to it on the tin. Good even rain, sixty to the minute. More or less. I counted less.
morn|I open every back in the morning and let them look at the street a bit.
eve|In the evening I play draughts with Muthu at the coffee shop. He cheats by falling asleep.
!know:muthu|You should meet Muthu, from the hill train. In the evening he sits with me at the coffee shop and loses.
bust|I saw you go past in the wardens’ car. I waved. You were busy.
outs|They say you were unconscious. What was the time when you woke? You see, always look first.
rides|You ride in Grebs? They say “two minutes”. In all my years I never met one of those two minutes.
washes|Clean car. I noticed. It ticks better when it is clean, I am sure of it.
know:dov|This Dov writes to me for parts, with drawings. Good drawings. A man who draws a screw properly has a clean heart.
fv:dov.1|Dov’s signal is clear these days. Somebody took the hum away. Was that you?
know:mags|Mags left me a clock of her father’s. I have finished it. I have not told her. She is not ready.
know:aida|The turtle girl asked if I had a clock that ticks quietly. I built her one. Now she says she cannot hear it.
know:pakdin|Pak Din came to ask the time. We had tea. When he left it was another time altogether.
fv:muthu.1|Muthu told me about the drive. Every bend. It took longer than the drive.
st|You have a stall. Do you have a clock on it? A stall without a clock is just a table.
sean|{next} is {nextin}. I tell you so that you do not have to look at that telephone.
mp|You bring friends. Good. More ears. Let them stand on the side that works.
fit:0|That jacket is from the night. You look like somebody who is just coming home, all day long.
fit:3|So smart! Who died? Or who is getting married? I have a watch for both.
|My wife said I was born ten minutes late and spent my life catching up.
m:chpBund|That handwriting in Pell’s book was so small that I read the insides of watches now to rest my eyes.`,
A:`0|He repairs clocks and radios in Old Quay|Fifty years at the same bench. The bench has gone down on my side.
0|He is seventy, and deaf in one ear when it suits him|Seventy. This ear is thirty. The other one retired.
1|He has kept the time of the tower clock since he was young|The tower clock? I used to climb up and wind her. Now I look at her from below and we both feel it.
1|He plays draughts with Mr. Muthu in the evening|Four hundred and something games. Muthu says he leads. Muthu also says the hill train was never late.
2|His wife was called Mei Lan. She sang along to the radio|Mei Lan sang with every song, half a line behind. The best thing I ever heard was half a line late.
3 !me3|Her radio stands on his shelf. He has never dared to open it|That brown radio is hers. I repair everything in this street, but that one I leave. If I open it and cannot mend it, you see.`,
Q:`late|Tell me. Are you early, or are you late?
>Early|Then you have waited for people all your life. Sit down, I know that chair.|You are the early one. I put the stool out five minutes ago.
>Late|Ha! Like me at my own birth. The best people are ten minutes late.|You said you are always late. Today you are exactly when you are.
hear|If you could hear one sound again, from long ago, what would it be?
>A voice|Yes. Yes, that is what everybody says, when they are honest.|I thought of what you said. A voice. I turned the shop off for a minute, to listen.
>A door|A door! Somebody coming home. That is clever. That is sad and clever.|I oiled no doors since you told me. Let them creak. Somebody is coming home.`},
muthu:{G:`new|Good day. Muthu. Forty years I drove the hill train. You have the face of somebody who looks out of the window. I like that.
new|My name is Muthu. For forty years I smelled of warm iron and wet leaves. Now it is only soap. Sit, please.
gap3|{ago}! In my time the train would have waited for you. Well. Two minutes.
gap8|You were away so long that I told Wei you had been transferred.
gap0|Twice on one ticket! I will allow it.
gap1|Ah, my passenger. Come, come, no pushing, there is only one of you.
heat|That whistle is not one of mine. Off with you, and no running on the platform.
hurt|You took a bend too quickly. I can see it from here.
rain|Wet rails today. Every wheel would be singing. Come under the roof.
morn|Good morning! First train weather. The hill has its blanket on.
eve|Good evening. This is when I used to light the lamps, one end to the other.
hot|A hot day. The rails grow, you know. A finger’s width by noon, from here to the tunnel.
beat|What did you do to that poor machine? A driver bows to his engine. He does not kick it.
armed|There was one rule on my train that had no exceptions, and that was it. Put it away.
sea|{fest}! I drove on every one of them, so that everybody else could get home.
k2|I kept you the window seat. It is a bench, but it is the window end.
k3|My stoker! That is what I call you to Wei. It is a promotion.
poor|No fare? In forty years I never saw a person without a ticket. I was looking at the view.
m:chpTea|Ah, my tea driver! When I tell it, it is always twelve sacks. Do not correct me.`,
T:`|Every bend on the hill line has a smell. The fourth is eucalyptus. The fifth is somebody’s curry, since 1981.
|A train does not turn. The hill turns, and the train agrees with it.
|I never once blew the whistle in anger. Twice for a buffalo, but we were friends.
|Goats have no idea of a timetable. I carried one to the top once. It got off at the right station.
|My wife said I talked to the engine more than to her. The engine never answered, so it was easier to be right.
|People wave at a train. Nobody waves at a bus. I have thought about it for years.
rain|In rain you can hear the hill drink. You must stand quite still by the ferns for it.
morn|In the morning mist you drive by your nose. Tea, tea, wet stone, tea, station.
kopi|Wei thinks I am asleep when I play. I am. I still win.
aft|In the afternoon I like to sit where people change trains. Everybody looks up at the same board.
!know:wei|My friend Wei mends clocks on the main street. Shout on the left side. Or the right. Try both.
bust|The wardens took you for a ride. Did they stop at every station?
outs|You had a derailment, I heard. Were the passengers all right?
rides|A Greb! The driver looks at the telephone and the telephone looks at the road. Where is the nose in all this?
fares|You drive passengers yourself, I hear. Then you know it: the best ones sleep, and trust you.
|Driving is the art of arriving without anybody noticing the driver.
know:pakdin|Pak Din gets on at the last moment, always, and always slowly. I never once left without him.
know:lenggang|Lenggang walks the whole hill rather than take a moving stair in the city. He told me, so it is no secret. Or it is now.
know:aida|Miss Aida asked how many sleepers there are to the top. I told her. She went and counted. I was one short.
know:rosa|Nurse Rosa sings when she drives. I heard her on the hill road once, two bends away, and gave her a green light in my heart.
fv:wei.2|The tower clock is right again! I set my whole afternoon by it, and I have no plans at all.
fv:aida.1|You counted turtles with Miss Aida. Was the total an even number? She sleeps better then.
st|A stall! On the platform we had a man with boiled peanuts. You are now part of a great tradition.
sean|{next} is {nextin}. In my time we put paper flowers on the engine for all of them. She never complained of any.
mp|A whole group! Stand behind the yellow line, please. There is no line. Imagine it.
fit:4|You are dressed for a journey. Now you only need a sandwich and a reason.
fit:5|Race crew. My goodness. My engine did nineteen miles an hour, and people held on to their hats.
|The young driver on the railcar is a good girl. She takes the seventh bend like me. I never told her how I do it.
m:chpLight|They let me bring the train in one more time, that evening. Four minutes late, and I waved to the seventh bend.`,
A:`0|He drove the hill train for forty years|Forty years, one hill. People say, was it not boring? I say, is your wife boring? Then they are quiet.
0|He knows every bend by its smell|My eyes are not so good now. My nose is still a first-class nose.
1|In the evening he plays draughts with Uncle Wei|In the evening you find me at the coffee shop, letting Wei think.
1|His engine was called Number Six|Number Six. She is in a museum now, with a rope round her. I went once. I did not go twice.
2|He keeps a box of things that people left on the train|I have a box at home. Forty years of lost things. Every one of them somebody still thinks about at night.
3 !me3|On his last day nobody told him it was the last|One evening they said, thank you, from tomorrow it is the railcar. I had not said goodbye to the seventh bend. That is the only thing.`,
Q:`seat|On a train. Forwards, or backwards?
>Forwards|A person who wants to see it coming. Good drivers sit so.|You sit forwards, you told me. I gave you the end that looks up the hill.
>Backwards|Ah, a person who likes to see where they have been. We could have talked for hours.|Backwards, you said. I tried it. You see everything leave so politely.
far|Would you rather go far, or come home?
>Go far|Go, go. Somebody has to bring back the stories.|Did you go far since you were here last? Tell me one thing. A small one.
>Come home|My wife’s answer, too. She was the terminus.|You are one who comes home. So am I. The hill is always at the right place.`},
lenggang:{G:`new|You walk loudly. The leeches will be pleased. Lenggang. I guide people. Some I bring back.
new|You looked at the ground, then up, then behind you. Good. Most people only look at the telephone. I am Lenggang.
gap3|{ago}. I looked for your tracks. I found a tourist instead. He was fine.
gap8|I told the longhouse the forest had eaten you. We were sorry about it for a whole dinner.
gap0|You again. The path is not even cold.
gap1|Good. You came back the same shape.
heat|You are being hunted. I know the signs. One of them has a blue light on it.
hurt|You are leaking. That will bring ants. Sit still.
rain|This is not rain. This is the sky being friendly. Rain is when the river comes to ask how you are.
morn !city|The hornbills went over already. They said nothing about you.
eve !city|Evening. Everything that lives here is getting up now. Most of it is looking at you.
hot|Hot. In the shade it is only hot.
beat|Your car looks like something that fell out of a tree. Slowly.
armed|You brought that to look at birds?
sea|{fest}. I have eaten three times in two houses. Please walk slowly.
k2|Ah. Somebody I do not have to be polite to. Sit.
k3|There is a place on the veranda that is yours now. The dog has agreed.
poor|No money? The forest takes no cards either.
m:chpTrail|You walk better now. Like a smaller bus.`,
T:`|Tourists ask if there are snakes. I say no. The snakes ask me the same about tourists.
|If you are lost, stand still. If you are not lost, also stand still. You see more.
!city|That tree is four hundred years old. It has never been to a meeting.
|A man asked me the name of a leaf. I told him. He asked what it does. It is a leaf. It leafs.
|The hornbill sounds like a train that is late. When she flies, you hear every feather pay for itself.
|My grandmother could smell a pig at two hundred steps. My grandfather washed after that.
rain !city|The leeches come out for this. They have waited since Tuesday to meet you.
dry morn !city|In the morning the forest is loud, like a market where nobody buys.
eve !city|You see the two green lights under the floor? Spider. Do not worry. It has eight legs and no interest.
city|This city is all right. The trees are very straight and somebody lives in them.
step|You see that staircase? It moves. By itself. Nobody finds that strange. I find it strange.
!city|On some days I sell our mats and baskets at the craft market in the city. Straight there, straight back, stairs only.
bust|The wardens caught you. I have caught an eel with my hands. It was angry in the same way.
outs|You slept in the hospital. Good beds. No frogs. I could not close an eye there.
ride|You came in a car. I saw a deer today. It had no car. It looked well.
rides|You pay a stranger to sit in front of you and not talk. I should charge for that.
know:aida|Miss Aida wanted to know how many hornbills we have. I said: enough. She has not forgiven me.
fv:aida.1|You helped with the small turtles. Good. The sea is far for somebody with four spoons for legs.
know:muthu|Old Muthu knows the hill with his nose. I respect a man who knows one thing completely.
know:rosa|Rosa sewed up my hand. She sang. I did not know where to look.
know:pakdin|Pak Din is the only person I have to wait for in the forest. We once missed a sunset together. Nice day.
st|I hear you sell things. If you sell chairs, let people see there is nothing under them. I mean it. It helps.
sean|{next} is {nextin}. I know because my aunt has begun to count chickens.
mp|There are more of you. Walk behind each other. The last one tells me if he is gone.
fit:3|A dinner jacket. In the forest. The mosquitoes will think it is a wedding.
fit:2|Sunglasses. Under trees. All right.
|I have a daughter in the city. She studies how to build bridges. We cross the river on a log. She has opinions about the log.
m:chpHatch|There is still sand from that night in my pack. And one sock. It is not mine.`,
A:`0|He is an Iban guide from the longhouse in the Rainforest|We are twenty-two doors under one roof. If I sneeze, twenty-one doors say something.
0|He guides people through the forest and brings most of them back|I guide. I walk in front, they talk behind. At the end they thank the forest and pay me.
1|He goes to the city now and then, to sell baskets at the craft market|The mats and baskets are my aunt’s work. She stays home. She says the city should come to her.
1|He is afraid of escalators. Do not mention it|I am not afraid. I just do not step on a floor that is leaving.
2|His daughter Sua studies in the city|Sua is my daughter. She learns to build bridges. Clever. She has her mother’s head and my feet.
3 !me1|He missed Sua’s prize because of an escalator|Sua had a prize in the city, on the upper floor, at the top of one of those stairs. I said I had a cold. I did not have a cold.`,
Q:`fear|What are you afraid of? I will not laugh. I do not laugh.
>Heights|Then do not look down. There is nothing new there. It is the ground.|You said heights. I thought of you on a branch yesterday. I held on for both of us.
>Being left behind|Hm. I always count the people behind me. You also.|I counted today. You are here. Good.
>Nothing|Everybody has a moving stair somewhere.|Still afraid of nothing? Look at the back of your neck. No, do not.
bird|A bird calls and you do not know it. What do you do?
>Listen until it calls again|Good. That is the whole job, and you did not even pay.|There was a call today I did not know. I waited, as you would have.
>Look it up|My daughter does this. The telephone said it was a kettle.|I asked my daughter to look up a bird. The telephone was right. I am not happy about it.`},
rosa:{G:`new|Hi! Rosa. Night nurse, day sleeper, and I have too much food in this bag. Hold this. No, eat this.
new|I do not know you, so you have never been brought in on my shift. Well done! I am Rosa.
gap3|{ago}! I looked for you on the list, you know. I was so happy you were not on it.
gap8|I thought you had moved away. Or got sensible.
gap0|You again! Did you forget something, or did you just like it?
gap1|There you are! You look awake. Tell me how that feels.
heat|No sirens near my patients, please! Go round the block and come back boring.
hurt|Stop. Sit. Look at me. How many fingers? It was three. Nearly.
rain|Come out of the wet, or I will see you again tomorrow, with a cough.
morn|Good morning! For me it is good night. I say both, to be safe.
eve|Evening! I have just got up, so do not ask me anything clever.
night|Quiet night so far. I did not say that. Nobody heard me say that.
hot|Drink some water. No, now. I will wait.
beat|Was anybody in that car when it got like that? You? Let me see your neck.
armed|If that goes off, I am the one who works late. Away with it, please.
sea|{fest}! I swapped two shifts and cooked for eleven. Nine came. We need you.
k2|My favourite healthy person!
k3|I sang on the way here and you know which one. Come on, you do the second line.
poor|Have you eaten? You have not. I know that look, it is not in the medical books.
m:chpTrail|There is the one who brought me the centipede man! His hand is fine. He writes to me about his shoes.`,
T:`|I cook when I cannot sleep. My neighbours have never been so well and so tired.
|On nights everybody tells the truth. At four in the morning nobody has the strength for anything else.
|People say hospitals smell of soap. Mine smells of my ginger soup. I may have done that.
|Where I come from we pound the rice and sing with it. In my flat I only sing, because of the neighbour below.
|A man thanked me today for a bed, a plaster and a joke. The joke was not mine. Nor was the bed.
|I have a good singing voice from second gear up.
rain|On a rainy night they all come in with the same story. It is always a scooter and always a cat.
clinic|You hear that beep? It is a good beep. When you know the bad one, this one is music.
eve|I eat breakfast now. Noodles, soup, a doughnut. Do not tell a doctor. I work with several.
bust|They took you in! Did somebody look at your wrists? Those cuffs are never clean.
outs|I read your chart, after they carried you in. Under “cause” somebody had written “driving”. Just that.
!outs|Do you know, you have never been one of my patients. Let us keep it like that.
fares|You drive a Greb! Then you know what I know. People will tell their whole life to the back of a head.
ride|Wear the belt in that {car}. I mean it. I will ask your passengers.
know:pakdin|Pak Din wants me to sing with his group. I said when I have slept. He said there is no hurry. With him there never is.
fv:pakdin.2|I heard you at the rehearsal! Well. I heard the drum, and somebody near the drum.
know:aida|I bring Aida soup and she says thank you to the thermos. She has been alone with those eggs too long.
know:lenggang|Lenggang did not make one sound when I stitched his hand. Then I had to use the lift, and he took the stairs. Six floors.
know:wei|Uncle Wei comes in for his ear. He hears everything. I think he likes the waiting room.
know:dov|I ask Dov for a song at three every night. He plays it at five past, and pretends it was his idea.
know:sunday|Auntie Sunday gives me recipes with one thing missing. She says “you will find out”. I am still looking.
st|You have a stall! Do you wash your hands? Show me. Good. What are you selling?
sean|{next} is {nextin}! Who is cooking? If nobody says anything, it is me.
mp|So many friends! Is anybody allergic to peanuts? Hands up. Good.
fit:0|You are dressed for a night shift too. We should start a club. We would never all be awake.
fit:2|Beach clothes! Did you put cream on? The back of the neck. Nobody ever does the back of the neck.
|My shoes have done more kilometres than my car. The car is jealous.
m:chpLight|My three fishermen sleep at home again. Three empty beds, and I was never so pleased about anything.`,
A:`0|She is a night nurse at the island clinic|Eight in the evening until six in the morning. The moon and I are colleagues.
0|She cooks for everybody|I only know recipes for twelve. So I need eleven people. It is not my fault, it is arithmetic.
1|She is Kadazan, from a village under a big mountain|My village is far, under a mountain with its head in the clouds. When I miss it, I cook louder.
1|She sings when she drives|If I stop singing I fall asleep. It is not art, it is safety.
2|She sends half her pay home for her little brothers|Two brothers at school. One wants to be a doctor. The other wants the first one to do his homework.
3 !me3|She has not slept a whole day through in a year|Shall I tell you something? I have not slept a day through for a year. The street is so loud. I say I am fine. I am very good at saying it.`,
Q:`sing|Do you sing? Everybody sings. Where do you sing?
>In the car|Of course in the car! The best room there is.|Did you sing on the way here? You did. You still have it on your face.
>Never|Never! We will see about that. I have a car and you have ears.|The one who never sings. I have not given up on you.
sick|When you are ill, are you brave or terrible?
>Brave|The brave ones are the worst. They come on Friday with something from Monday.|You are one of the brave ones, so I ask twice. Are you well? Are you really?
>Terrible|Thank you! At last. Tell me where it hurts, all of it, slowly.|I tell the others about you. “Terrible when ill”, I say, “and honest.” They want to meet you.`},
pakdin:{G:`new|Peace. Sit first. Then we find out who you are. I am Pak Din. I grow rice, and it lets me.
new|You came quickly. From where? Never mind, you are here now. They call me Pak Din.
gap3|{ago}. That is nothing. The rice needs four months, and I still like it.
gap8|You were long away. The field was green when you were here. Or was it another one? Sit.
gap0|You came back before I had finished the thought. Good. Now you can hear the end.
gap1|Ah. I was just going to wonder about you.
heat|People are looking for you, and in a hurry. I do not know that kind of people. Go round by the dyke.
hurt|You fell. Everybody falls. The field is soft, that is why I like it.
rain|Rain. Good. Now I do not have to do anything until it stops.
morn|Morning. The birds have already read me the news.
eve|Evening. The heat has gone home. We can, too, or not.
hot|At this hour only two things stand in the sun. My rice, and people from the city.
beat|Your car has had a day. Let it sit next to the buffalo.
armed|What is that for? The birds? They would only laugh. Put it down.
sea|{fest}! Eat slowly today. It is a long day if you do it properly.
k2|I knew it was you. The frogs did not stop for you.
k3|Sit where you always sit. I did not let the cat have it.
poor|No money? The rice is up to here. We have never been so rich.
m:chpBund|You have got off the motorbike. Good. It has been resting ever since. So have I.`,
T:`|A man told me time is money. I asked him what he bought with it. He had to go.
|You cannot pull at rice to make it grow. My son tried. He is in insurance now.
|The buffalo knows when we stop. I only tell him so that he thinks it is my idea.
|Everybody has a drum in them. Put your hand here. You see? And nobody taught you.
field|My father planted this corner. I walk round the edge of it every day, to greet his feet.
|They made the road straight, to save four minutes. Nobody has shown me the four minutes yet.
rain|Listen to the frogs. First one, then three, then all. The dikir barat is just the same.
morn|I look at the water first. If the water is right, the rest of the day may do as it likes.
hall|In the hall one man sings a line and the others give it back to him. So nobody carries a song alone.
!hall|In the evening we play in the village hall. Drum, gongs, and a row of men clapping. Come and sit in the row.
aft|After the noon rest the day begins again. That way you get two.
bust|The wardens had you. Did they give you tea? In my village you always get tea first. Then nobody remembers why.
outs|You were in the hospital. You see what comes of standing up too quickly.
ride|You left the car in the shade. Good. You are learning.
rides|I took a Greb once. The boy asked if I had a preferred route. I said yes. It took all afternoon. We are friends now.
parcels|You carry parcels for people. Good work. A parcel is somebody thinking of somebody.
know:muthu|Muthu held the train for me every day for thirty years. I was never late. He was early.
know:wei|I went to Wei to ask the time, and he told me about his wife. That was a better answer.
know:sunday|My rice goes over the bridge to Auntie Sunday. She sends me chilli oil. The buffalo is afraid of it.
know:rosa|That nurse has a voice like a bell in a bucket. I mean it well. It carries. We need one like that.
fv:rosa.3|Nurse Rosa slept! The whole kampung heard about it. We were very quiet and very proud.
fv:lenggang.1|Lenggang went up that moving stair? With his eyes open? I must sit down. I am sitting down. Good.
st|You have a stall. Sit behind it, not in front. And do not call out. They will come. Or they will not.
sean|{next} is {nextin}. That is soon. We should begin to think about beginning.
mp|You came with others. Good. Rice is never planted by one.
fit:1|Dock clothes. Honest clothes. You could plant in those.
fit:5|You are dressed for a race. I hope you win it and then come back and sit down.
|When you have nothing to say, plant something. After four months you do.
m:chpHatch|My wife asked about her second-best pot. I said it is famous now. She said, it is still a pot.`,
A:`0|He grows rice in the Paddy Flats|Rice. My father, too. His father had also thought of something else, for a week.
0|He is never in a hurry|I was in a hurry once. I arrived, and it was only me there.
1|He plays the drum in the dikir barat group|The rebana is the big drum. You hit it with the hand, but you play it with the waiting.
1|His group meets in the village hall in the evening|We are nine men and we know forty songs. Or it is the other way round, on a bad night.
2 !me1|The skin of his drum is older than his son|The skin on my drum was a goat that my father knew. It is tired now. So we play softer. Nobody says anything.
3 !me3|He thought the group would end with him|The young ones went to the city. I thought: when my hands stop, it stops. I did not say it. A thing you say aloud sits down at the table.`,
Q:`hurry|What did you hurry for, last time? Do you still know?
>Yes|Then it was perhaps worth it. That is rare. Keep it.|You told me you knew what you hurried for. I thought about it, along one whole dyke.
>No idea|Ha! You see. Neither do they. Sit down again.|You did not know why you hurried. I tell everybody that story. Slowly.
rice|What is the best thing to eat with rice?
>Something hot and sour|Good. That wakes the rice up.|I had something hot and sour today, and I said your name to it.
>More rice|You! You may stay as long as you like.|More rice, you said. My wife laughed for two days. She says you must come and eat.`},
dov:{G:`|Fumarole FM, off the air for one minute. It is you. Good. Talk quickly, or slowly, but talk.
gap3|{ago}. Silence is my trade, and that was a long one.
gap0|You again. Two calls in one day. The mast is blushing.
heat|I hear you on two channels, mine and the wardens’. Keep moving.
rain|Rain on the mast. If I crackle, that is weather, not feeling.
night|You are up. I am up. That makes it a programme.
morn|Morning? I have heard of it.
sea|{fest}, on air all day. I have records for this that nobody else alive will admit to.
k2|My best listener. Do not tell the other one.
k3|You do not have to say who it is. I know your breathing. That sounded better in my head.
m:chpLight|This is Dov Perrault, the keeper’s boy. I say it like that now. Good evening.`,
T:`|You will never see me. It is nothing personal. A voice with a face is just a man in a shed.
|I play what the big stations are afraid of. Mostly accordions.
|I once had the whole bay listening. Then I sneezed. People still write about it.
night|At night the signal goes twice as far. So does everything you say.
bust|I dedicated a song to you while they had you in the cell. It had handcuffs in it, in the drum part.
outs|I read out the hospital list, by accident. You got applause.
m:air|The aerial you brought still works. It leans a bit. So do I.
!m:air|One day I will have a job for you. It will be high up and against several rules.
know:wei|Uncle Wei posts me parts wrapped in newspaper from before I was born. I read every one.
know:rosa|There is a nurse who asks for the same song at three each night. I would play it if she forgot. She never forgets.
know:mags|Do not mention the battery to Mags.
know:sunday|I put a hand round Sunday’s door and soup comes out. That is the whole of our friendship. It is a very good one.
sean|{next} is {nextin}. I am looking for the right records. They are under the wrong records.
mp|I hear more of you on the line. Hello, everybody. Do not all breathe at once.
|If the hum comes back, wiggle something. That is all of radio.
m:chpLight|I have a red lamp on my horizon these days. It goes off and it comes back. I count the seconds in between. Aida taught me.`,
A:`0|He runs Fumarole FM, a pirate station|Fumarole FM. One man, one mast, no licence.
0|Nobody has ever seen him|People have guessed me tall, old, twins, and a woman. I leave all of it standing.
1|He is awake at night and asleep at noon|I sleep at noon, when nothing on the radio matters.
1|Uncle Wei sends him parts by post|I have never met Uncle Wei. We have written to each other for nine years, about screws.
2|His mother listened to the radio alone at night|My father worked nights, and my mother had only the radio. I thought: somebody should be in there. That is half of it. The other half is quiet.
3|He keeps the microphone on when he is lonely|Sometimes there is nothing playing and I leave the microphone open. You can hear the sea. Some people know what that means. You do.
1 m:chpLight|He was the lightkeeper’s boy at Fisher Cove|I put a light out when I was eleven, and a boat hit the rocks. I have talked every night since, so that it is never that quiet again. Now it burns, and I still talk. It has become a habit.`,
Q:`song|What do you want to hear when you cannot sleep?
>Something slow|Slow it is. I have one so slow it is still going on.|I played your slow one last night. Somebody rang to ask if the station had stopped.
>Something loud|A person after my own neighbours’ hearts.|I had your loud one on. A window broke. It may have been the wind.`}};
// what the app writes instead once their three favours are done (the number: which of the lines about themselves)
const FLK_AFTER={mags:{5:'His old car runs again. She drives it on Sundays, slowly'},sunday:{4:'She has a sister in Old Quay. They speak on the telephone, loudly',5:'Nobody calls that chair broken any more'},aida:{5:'Number 41 came back. Aida says the sand got in her eyes'},wei:{5:'Mei Lan’s radio plays again, half a line behind'},muthu:{5:'He said goodbye to the seventh bend. The driver waves to him now'},
  lenggang:{5:'He went up. He says the view is all right'},rosa:{5:'She slept a whole day through. She still talks about it'},pakdin:{4:'His drum has a new skin, and a new voice',5:'Young people sit in his row now, and one of them has a drum'}};
