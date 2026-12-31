import type { Story } from "../events";

// The trades, the boatyard, the bay and the night shift. Things can fall on you.
export const handStories: Record<string, Story> = {
  "tr-live": {
    track: "trade",
    odds: 0.8,
    scene: ({ has, kid, mate }) => {
      const name = has("kid") ? kid : mate;
      return {
        title: "You said it was off",
        text: `“Is it off?” said ${name}, and you said, “It’s off.” You hadn’t checked. There was a bang and a smell, and ${name} is sitting on the floor on the other side of the room, holding one hand in the other and laughing. It isn’t a good laugh.`,
        answers: {
          hospital: [
            "Drive to the hospital and tell them exactly what happened",
            {
              say: `Two fingers and a night on a monitor. You told the doctor, then the inspector, then ${name}’s mother. She hit you with a handbag and then held on to your arm. You test everything twice, out loud.`,
              standing: -12,
              kid: 6,
              spark: 5,
              stress: 2,
              did: ["tr:burned", name],
            },
          ],
          hush: [
            "“You’re all right, aren’t you?”",
            55,
            {
              say: `${name} was all right. ${name} went home, came back on Monday and has never asked you a question since.`,
              kid: -20,
              spark: -10,
              mood: -8,
              did: ["tr:hushed", name],
              next: ["sued", 3],
            },
            {
              say: `${name} was all right until about nine o’clock that night. The heart does odd things afterwards. They got there in time. The hospital rang the inspector, and the inspector rang you.`,
              out: "sacked",
              shunned: 4,
              mood: -18,
              stress: 3,
              did: ["tr:hushed", name],
              next: ["sued", 3],
            },
          ],
        },
      };
    },
  },
  "tr-wall": {
    track: "trade",
    odds: 0.7,
    scene: ({ mate }) => ({
      title: "Behind the plaster",
      text: `You’ve opened up a wall and there’s a biscuit tin in it. There’s $60,000 in the biscuit tin. The old lady who owns the house is downstairs making you a sandwich. ${mate} has quietly shut the door.`,
      answers: {
        down: [
          "Take it downstairs",
          {
            say: "She looked at it and said, “So that’s where he put it.” She’d been divorced for thirty years over that tin. She gave you $500 and a sandwich, and then she rang him.",
            cash: 500,
            mood: 12,
            spark: 7,
            did: "tr:tin",
          },
        ],
        split: [
          `Split it with ${mate}`,
          65,
          {
            say: `You took $30,000 each and plastered the wall. The sandwich was egg. You can’t eat egg now. ${mate} can.`,
            cash: 30000,
            spark: -18,
            mood: -8,
            did: ["tr:took", "MATE"],
            next: ["n:tin", 5],
          },
          {
            say: `You split it. ${mate} paid for a car in cash and told the dealer the whole story. You gave yours back in the same tin.`,
            out: "sacked",
            shunned: 4,
            mood: -14,
            did: ["tr:took", "MATE"],
          },
        ],
        wall: [
          "Plaster over it",
          {
            say: "You put it back and plastered over it. You didn’t say anything to anybody. Every few years you drive past, to see if it’s for sale.",
            mood: 2,
            did: "tr:left tin",
          },
        ],
      },
    }),
  },
  "tr-harness": {
    track: "trade",
    rank: 1,
    odds: 0.75,
    scene: ({ boss, liked }) => ({
      title: "Where was his harness?",
      text: `Colin Reddy fell from the third floor this morning. He’ll live. He won’t walk. There weren’t enough harnesses, and you’d said so in May. ${boss} has a form that says he was given one and took it off. There’s a space at the bottom for a witness.`,
      answers: {
        sign: [
          "Sign",
          {
            say: `You signed. Colin got nothing, because he’d taken it off. There were enough harnesses by the Monday. They were very good ones.`,
            cash: 5000,
            boss: 12,
            standing: 6,
            spark: -20,
            mood: -16,
            did: ["tr:signed", "Colin Reddy"],
            next: ["tr-colin", 3],
          },
        ],
        may: [
          "Show the inspector what you wrote in May",
          liked(55),
          {
            say: `The firm paid for Colin’s house, his ramps and his girls’ school. ${boss} doesn’t work in anything with floors now. Colin sends you a rude postcard every May.`,
            spark: 14,
            mood: 8,
            standing: 4,
            boss: -30,
            did: ["tr:may", "Colin Reddy"],
          },
          {
            say: "Colin got his money. You didn’t get another day’s work out of that firm, or out of anyone who has lunch with it.",
            out: "sacked",
            shunned: 3,
            spark: 14,
            did: ["tr:may", "Colin Reddy"],
          },
        ],
      },
    }),
  },
  "tr-colin": {
    forced: true,
    at: "job",
    scene: ({ liked }) => ({
      title: "Colin Reddy’s ramp",
      text: "Colin Reddy’s wife is building a ramp out of doors, on her own, in the rain. She doesn’t know who signed the form. She thinks you’ve come to help. You’ve got a hammer in the van.",
      answers: {
        build: [
          "Build the ramp and say nothing",
          {
            say: "You built the ramp. It took three weekends and it’s the best thing you’ve ever made. Colin came down it with his arms out. He said you were the only one from the firm who’d come.",
            mood: -8,
            spark: 4,
            body: 2,
            did: ["tr:ramp", "Colin Reddy"],
          },
        ],
        truth: [
          "Build it, then tell them",
          liked(50),
          {
            say: "Colin didn’t speak for a long time. Then he asked if you’d say it again to somebody with a tape recorder. He got everything he was owed. He’s never forgiven you. He uses the ramp.",
            spark: 14,
            mood: 2,
            standing: -10,
            did: ["tr:righted", "Colin Reddy"],
          },
          {
            say: "She asked you to leave. She took the ramp up afterwards and built another one herself. It’s crooked.",
            mood: -12,
            spark: 6,
            did: ["tr:righted", "Colin Reddy"],
          },
        ],
      },
    }),
  },
  "tr-bones": {
    track: "trade",
    odds: 0.65,
    scene: ({ boss }) => ({
      title: "Somebody’s down there",
      text: `The digger has turned up a jawbone. If you report it the site stops for months, at $9,000 a day, and everyone goes home without pay. ${boss} has suggested it’s a sheep. It has a filling.`,
      answers: {
        report: [
          "Stop the digger",
          {
            say: "It was a Roman, or possibly a dentist. There were thirty-one of them. The site was closed for seven months and is now a museum. You’re in a photograph, pointing.",
            cash: -1500,
            standing: -4,
            boss: -8,
            spark: 6,
            mood: 6,
            did: "tr:bones",
          },
        ],
        sheep: [
          "“It’s a sheep”",
          {
            say: "It was a sheep. It’s under a shoe shop now. Two of the staff have resigned, and neither of them wanted to say why.",
            standing: 5,
            boss: 6,
            mood: -5,
            did: "tr:sheep",
          },
        ],
      },
    }),
  },
  "tr-dark": {
    track: "trade",
    odds: 0.7,
    scene: ({ able }) => ({
      title: "The generator didn’t start",
      text: "Half the city has lost power, and the hospital’s generator hasn’t come on. You were three streets away. There’s a baby unit on the fourth floor with eleven machines on batteries. The batteries say nineteen minutes. The manual’s in German.",
      answers: {
        go: [
          "Get in there",
          able(70),
          {
            say: "It was a mouse. It had been a mouse, anyway. You got it going with two minutes left and a piece of your own belt. You could hear them cheering through four floors. You sat down next to the mouse.",
            mood: 20,
            spark: 14,
            standing: 12,
            did: "tr:nineteen",
          },
          {
            say: "You couldn’t start it. Eleven nurses stood in the dark and squeezed eleven little bags by hand, for fifty minutes, until it came back. All of them lived. You still can’t work out what you’d missed.",
            mood: -4,
            spark: -4,
            stress: 2,
            did: "tr:nineteen",
          },
        ],
        wait: [
          "Ring the people who fitted it",
          {
            say: "They came in forty minutes and had it going in one. It was the big green button. You go past on the other side.",
            mood: -10,
            standing: -3,
          },
        ],
      },
    }),
  },
  "tr-rewire": {
    track: "trade",
    odds: 0.6,
    scene: ({ mate }) => ({
      title: "The last man told her nine thousand",
      text: `Mrs Okonjo has been told her whole house needs rewiring, for $9,000. You’ve had a look. It needs a fuse. It’s forty cents. The last man was ${mate}.`,
      answers: {
        fuse: [
          "Put in the fuse and say so",
          {
            say: `You charged her forty cents. She paid in coins, exactly. She’s told everyone. You’ve got more work than you can do, and ${mate} has taken you off the darts team.`,
            standing: 6,
            mate: -25,
            spark: 7,
            did: "tr:fuse",
          },
        ],
        mate: [
          `Put in the fuse and have a word with ${mate}`,
          60,
          {
            say: `${mate} said it had been a bad winter and there were debts. You knew about the winter. ${mate} went round on Sunday and did Mrs Okonjo’s gutters for nothing.`,
            mate: 6,
            spark: 6,
            did: ["tr:gutters", "MATE"],
          },
          {
            say: `${mate} asked who’d made you the pope. You haven’t had an answer to that yet.`,
            mate: -20,
            mood: -6,
          },
        ],
        nine: [
          "“Nine sounds about right”",
          {
            say: `You split the job with ${mate}. It took four days, to make it look like something. She made you both lunch.`,
            cash: 4500,
            mate: 8,
            spark: -14,
            did: "tr:nine",
          },
        ],
      },
    }),
  },

  "bo-launch": {
    track: "boats",
    odds: 0.8,
    scene: ({ able, boss }) => ({
      title: "She goes in very well",
      text: `There’s a brass band, a bishop and a bottle on a string. The boat you’ve spent two years on goes down the slip like a swan. Then she goes on going down. The band hasn’t noticed yet. ${boss} is still saluting.`,
      answers: {
        dive: [
          "Go in after her",
          able(50),
          {
            say: "Somebody had left a plug out. You found it with your foot, in your suit, eleven feet down. She came up slowly with you standing on her, and the band started again. The bishop said he’d seen worse baptisms.",
            mood: 16,
            standing: 10,
            did: "bo:dived",
          },
          {
            say: "You went in. So did the bishop, trying to help. She’s a reef now, and a good one. The paper had it on the front, with the salute.",
            standing: -10,
            mood: 2,
            did: "bo:sank",
          },
        ],
        clap: [
          "Start clapping, as if it’s a submarine",
          {
            say: "You clapped. After a moment everybody clapped. For about nine seconds you were the proudest builder of a submarine in the southern hemisphere.",
            mood: 10,
            standing: -5,
            did: "bo:sank",
          },
        ],
      },
    }),
  },
  "bo-seam": {
    track: "boats",
    rank: 1,
    odds: 0.8,
    scene: ({ boss, liked }) => ({
      title: "The seam on the Marigold",
      text: `The ferry Marigold goes at six with two hundred people on her. You fixed her hull this week. You’ve been in bed for an hour, and your hands know something you don’t. You didn’t go back over the last yard of the seam.`,
      answers: {
        stop: [
          "Get down there and stop her",
          55,
          {
            say: "You stood on the slip in your pyjamas until they shone a lamp on it. You could have got a hand through. The captain went and sat down behind a shed. Two hundred people complained about the delay.",
            spark: 12,
            standing: 8,
            mood: 4,
            did: "bo:marigold",
          },
          {
            say: "They shone a lamp on it. It was perfect. It was the best yard of the lot. You’d been so tired you’d forgotten how good you were. Two hundred people know you by your pyjamas.",
            standing: -5,
            mood: 6,
            did: "bo:marigold",
          },
        ],
        ring: [
          `Ring ${boss}`,
          liked(45),
          {
            say: `${boss} rang the harbour, the harbour rang the captain, and the Marigold stayed tied up with a hole in her. ${boss} came round in the morning with bacon, and neither of you could eat it.`,
            boss: 10,
            spark: 6,
            did: "bo:marigold",
          },
          {
            say: `${boss} said to go to sleep. At twenty to seven you heard the lifeboat go out. They got everybody. They got everybody. You say it to yourself quite often.`,
            mood: -16,
            stress: 4,
            boss: -14,
            did: "bo:lifeboat",
            next: ["bo-lamp", 2],
          },
        ],
        sleep: [
          "It’ll be fine. It’s always fine",
          {
            say: "At twenty to seven you heard the lifeboat go out. They got everybody except the captain’s dog. The captain never asked who’d done the seam. He just looked at everyone’s hands.",
            mood: -20,
            stress: 4,
            spark: -10,
            did: "bo:lifeboat",
            next: ["bo-lamp", 2],
          },
        ],
      },
    }),
  },
  "bo-lamp": {
    forced: true,
    at: "job",
    scene: () => ({
      title: "The captain of the Marigold",
      text: "He’s in the queue in front of you at the bakery. He’s older. He’s got a lead in his coat pocket, with nothing on the end of it. He turns round and looks at your hands.",
      answers: {
        say: [
          "“It was me”",
          {
            say: "“I know,” he said. “I’ve been waiting for one of us to be hungry at the same time.” He bought you a bun. You sat on the wall together and he told you about the dog.",
            spark: 14,
            mood: 4,
            stress: -3,
            did: "bo:captain",
          },
        ],
        pocket: [
          "Put your hands in your pockets",
          {
            say: "You put your hands in your pockets. “Nice day,” he said. You left without any bread.",
            mood: -12,
            spark: -8,
          },
        ],
      },
    }),
  },
  "bo-tub": {
    track: "boats",
    odds: 0.65,
    scene: ({ able }) => ({
      title: "Drawing number eleven",
      text: "The customer has changed his mind again. He’d like the mast further back, a hot tub further forward, and for it to be faster. You’ve explained about water. He’s asked if there’s another kind.",
      answers: {
        build: [
          "Build exactly what he’s asked for",
          {
            say: "You built it. It goes round in circles, quite fast, with the owner in the tub at the front waving. He’s ordered another one. He says it handles beautifully.",
            cash: 3500,
            mood: 6,
            spark: -5,
            did: "bo:tub",
          },
        ],
        good: [
          "Build a good boat and tell him it’s his idea",
          able(55),
          {
            say: "You built the boat you’d wanted to build since you were nine. He tells people he designed it. You see her go past sometimes with the evening behind her. She’s so quiet.",
            spark: 14,
            mood: 14,
            standing: 6,
            did: "bo:good",
          },
          {
            say: "He counted the hot tubs. There were none. You sold her at a loss to a woman with a parrot, who cried when she saw her.",
            standing: -8,
            cash: -1200,
            spark: 6,
            did: "bo:good",
          },
        ],
      },
    }),
  },
  "bo-ansel": {
    track: "boats",
    odds: 0.7,
    scene: () => ({
      title: "Ansel can’t hold the plane",
      text: "Ansel has built wooden boats here since he was thirteen. There’s one order left, and it’s the last there’ll ever be. His hands won’t close any more. He hasn’t told anybody. You’ve been coming in early and finding the tools on the floor.",
      answers: {
        night: [
          "Come in at night and do his share",
          {
            say: "You did it at night and left it as he’d have left it, with the pencil behind the vice. When she was finished Ansel ran his palm along her. “That’s your side,” he said. “It’s better.”",
            energy: -20,
            skill: 8,
            spark: 14,
            did: ["bo:ansel", "Ansel"],
          },
        ],
        hands: [
          "Ask him to teach you, and be his hands",
          {
            say: "He sat on an upturned bucket and swore at you for eight months. You’ve never been so happy. He named her after his wife, and then after some thought he had your initials cut small, inside, where only water will see them.",
            skill: 10,
            mood: 12,
            spark: 10,
            did: ["bo:ansel", "Ansel"],
          },
        ],
        tell: [
          "Tell the yard he’s not safe",
          {
            say: "They gave him a clock and an afternoon. The last boat was finished in fibreglass. Ansel came and looked at it through the fence.",
            mood: -14,
            standing: 5,
            spark: -10,
            did: ["bo:clock", "Ansel"],
          },
        ],
      },
    }),
  },
  "bo-hidden": {
    track: "boats",
    odds: 0.55,
    scene: () => ({
      title: "A cupboard nobody can find",
      text: "A polite man in a good coat wants a cupboard built into his yacht. It’s about the size of a person lying down. He’d rather it wasn’t on the drawings. He’ll pay $9,000, in an envelope that he’s already put on your bench.",
      answers: {
        build: [
          "Build it, and don’t ask",
          60,
          {
            say: "You built it so well that you couldn’t find it yourself. He sends a crate of oranges every winter. You’ve never known what to think about the oranges.",
            cash: 9000,
            spark: -8,
            did: "bo:cupboard",
          },
          {
            say: "The customs people found it in four minutes. Your initials were in it. You’d been proud of it. You weren’t charged, but the yard had to let you go.",
            cash: 2000,
            out: "sacked",
            shunned: 3,
            mood: -12,
            did: "bo:cupboard",
          },
        ],
        ask: [
          "Ask what it’s for",
          {
            say: "He said it was for his brother, who couldn’t leave a certain country in the ordinary way. You gave him back the envelope and built it for nothing, with air holes. In August a stranger came to the yard, shook your hand and couldn’t speak.",
            spark: 14,
            mood: 10,
            did: "bo:brother",
          },
        ],
        no: [
          "Push the envelope back",
          {
            say: "He took it well. The next yard along has a new roof.",
            mood: 1,
          },
        ],
      },
    }),
  },
  "bo-storm": {
    track: "boats",
    odds: 0.65,
    scene: ({ able }) => ({
      title: "Two of them, in one of yours",
      text: "It’s blowing sixty knots, and two boys have taken a dinghy out for a bet. You built the dinghy. The lifeboat’s half an hour off, on the other side of the point. The only thing in the yard with an engine is Mr Pruitt’s launch, and it isn’t paid for.",
      answers: {
        go: [
          "Take the launch",
          able(65),
          {
            say: "You found them by the noise. One of them was singing. You brought back two boys, one shoe and most of Mr Pruitt’s launch. He’s left the scratch on it, and shows people.",
            mood: 18,
            spark: 12,
            standing: 10,
            body: -4,
            did: "bo:boys",
          },
          {
            say: "The launch went over at the bar. You held on to it for forty minutes, and when the lifeboat came it already had the boys in it. They gave you a blanket. One of them had made you a hot chocolate.",
            body: -14,
            mood: 2,
            cash: -2000,
            did: "bo:boys",
          },
        ],
        wait: [
          "Light every lamp in the yard, so they can see the way",
          {
            say: "You lit everything, and then you set fire to the skip. They came in on it, bailing with a trainer. She’d floated the whole time, full to the top. “Who built this?” one of them said.",
            mood: 14,
            spark: 8,
            did: "bo:lamps",
          },
        ],
      },
    }),
  },

  "ma-whale": {
    track: "marine",
    odds: 0.85,
    scene: ({ mate, able }) => ({
      title: "Forty tonnes, still breathing",
      text: `There’s a whale on the beach at Curlew Sands. The tide turns in eleven hours. There are six hundred people with buckets and a man selling pies. You’re the one with the lanyard. ${mate} thinks she won’t make it, and has a kind way of doing it in the truck.`,
      answers: {
        wait: [
          "Keep her wet and wait for the tide",
          able(45),
          {
            say: "You organised six hundred strangers by singing. At four in the morning the water got under her and she just went, as if she’d remembered something. Nobody spoke. Then the pie man blew his nose.",
            mood: 22,
            spark: 18,
            standing: 10,
            energy: -25,
            did: "ma:whale",
          },
          {
            say: "The tide came in and she didn’t go with it. You had your hand on her when she stopped. Six hundred people stood there with their buckets until it was light, and then somebody thanked you.",
            mood: -16,
            spark: 4,
            energy: -25,
            did: "ma:whale lost",
          },
        ],
        end: [
          "Do the kind thing",
          {
            say: "You did it behind a tarpaulin, with your cheek against her. A little boy shouted that you were a murderer. You agreed with him most of that year.",
            mood: -16,
            stress: 2,
            did: "ma:whale lost",
          },
        ],
      },
    }),
  },
  "ma-six": {
    track: "marine",
    rank: 1,
    odds: 0.7,
    scene: ({ rival }) => ({
      title: "The thermometer",
      text: "Six years of your research say the bay is recovering. This morning you put your thermometer in a cup of tea and it said four degrees. It’s been wrong the whole time. The paper came out last month. People cried.",
      answers: {
        retract: [
          "Write to the journal",
          {
            say: `You took it back. It was the shortest thing you ever published. ${rival} said at the conference that it was the bravest thing they’d seen in science, and looked annoyed about it.`,
            standing: -8,
            spark: 12,
            rival: 15,
            mood: -6,
            did: "ma:retract",
            next: ["n:retract", 5],
          },
        ],
        quiet: [
          "Buy a new thermometer and say nothing",
          {
            say: "You bought a new thermometer. The government has set the fishing limits by your paper. The old thermometer’s in your desk. You had tea with it once more, to be sure.",
            spark: -16,
            stress: 3,
            did: "ma:quiet",
            next: ["ma-boats", 4],
          },
        ],
      },
    }),
  },
  "ma-boats": {
    forced: true,
    at: "job",
    scene: ({ rival }) => ({
      title: "There aren’t any fish",
      text: `The boats at Curlew Sands have come in empty for the third month. They fished what your paper said they could. ${rival} is on the radio, asking whether anybody has ever checked the numbers. There’s a drawer in your desk that you haven’t opened in four years.`,
      answers: {
        drawer: [
          "Open the drawer",
          50,
          {
            say: "You put the thermometer on the table at the fishermen’s hall and explained about the tea. Nobody hit you. A woman called Joss picked it up and read it. “Warm in here,” she said. The bay was closed that week. It’s coming back.",
            spark: 16,
            standing: -20,
            did: "ma:drawer",
          },
          {
            say: "You put the thermometer on the table at the fishermen’s hall. Somebody threw a crab. Your university released a statement, and then released you.",
            out: "sacked",
            shunned: 4,
            spark: 12,
            did: "ma:drawer",
          },
        ],
        sea: [
          "Throw it in the sea",
          {
            say: "You threw it off the end of the pier. Eleven boats were sold that winter. One of them’s a restaurant. You were taken there for your birthday.",
            spark: -20,
            mood: -16,
            did: "ma:sea",
          },
        ],
      },
    }),
  },
  "ma-slug": {
    track: "marine",
    odds: 0.7,
    scene: ({ s, boss, rival }) => ({
      title: "It’s never been seen before",
      text: `You’ve found a sea slug that nobody has ever seen. It’s purple, and it looks surprised. You get to name it. ${boss} has a sponsor who sells mattresses. ${rival} is suggesting, in front of people, that it’s only a sick one.`,
      answers: {
        love: [
          s.dating
            ? `Name it after ${s.people.peer.name}`
            : `Name it after ${s.people.friend.name}`,
          {
            say: s.dating
              ? `It’s named after ${s.people.peer.name}, for ever, in Latin. You explained that it was a compliment. You explained it several times.`
              : `It’s named after ${s.people.friend.name}, for ever, in Latin. ${s.people.friend.name} has it on a mug.`,
            mood: 10,
            partner: 8,
            friend: s.dating ? 0 : 8,
            did: "ma:slug",
          },
        ],
        rival: [
          `Name it after ${rival}`,
          {
            say: `It’s small, purple, and eats what other slugs have left. It has ${rival}’s name on it in every museum in the world. ${rival} can’t object without explaining why.`,
            mood: 14,
            rival: -15,
            did: ["ma:slug rival", "RIVAL"],
          },
        ],
        bed: [
          "Sell the name to the mattress people",
          {
            say: "It’s called the Slumberwell. They sent $4,000 and a mattress. Children do projects on it. You tell them it’s an old Greek word.",
            cash: 4000,
            standing: 4,
            spark: -6,
            did: "ma:slug",
          },
        ],
      },
    }),
  },
  "ma-octopus": {
    track: "marine",
    odds: 0.7,
    scene: () => ({
      title: "Somebody’s eating the crabs",
      text: "Every morning there’s one crab fewer in tank four. You stayed late to see. At ten past one Gerald, the octopus in tank two, lifted his lid, crossed the floor, had a crab, went home and shut the lid. Then he saw you.",
      answers: {
        lock: [
          "Buy a padlock",
          {
            say: "He had it open in four days. On the fifth he’d put it on your desk. You think it was a message.",
            mood: 8,
            standing: 2,
            did: ["ma:gerald", "Gerald"],
          },
        ],
        pipe: [
          "Leave a window open by the sea wall",
          75,
          {
            say: "He went on a Thursday, with a high tide. He took one crab for the journey. You reported it as evaporation.",
            mood: 14,
            spark: 10,
            did: ["ma:freed", "Gerald"],
          },
          {
            say: "He went out of the window, looked at the sea and came back in. He’s been in tank four ever since. He seems to have thought it was an offer of promotion.",
            mood: 12,
            did: ["ma:gerald", "Gerald"],
          },
        ],
        publish: [
          "Film it, and publish",
          {
            say: "Nine million people watched him shut the lid. He was moved to a bigger place, in a bigger city, with a better lock. You went to see him once. He turned the colour of your coat.",
            standing: 12,
            cash: 1500,
            mood: -5,
            did: ["ma:gerald", "Gerald"],
          },
        ],
      },
    }),
  },
  "ma-money": {
    track: "marine",
    rank: 1,
    odds: 0.65,
    scene: ({ boss, liked }) => ({
      title: "Could it wait until June?",
      text: `Your results are in. The new pipeline is killing the reef. The company that owns the pipeline also owns your boat, your lab and your chair. They’re selling in June. ${boss} asks, looking at the floor, if it could wait until June.`,
      answers: {
        now: [
          "Publish now",
          liked(50),
          {
            say: "It was on every front page. The sale fell through and the pipe was moved. They came for the boat, the lab and the chair. Somebody had started a collection. You do your research from a pedal boat shaped like a swan.",
            spark: 18,
            standing: 10,
            mood: 10,
            did: "ma:reef",
          },
          {
            say: "It was on page nine, next to a crossword. They came for the boat, the lab and the chair. You were in the chair.",
            out: "sacked",
            spark: 12,
            did: "ma:reef",
          },
        ],
        june: [
          "Wait until June",
          {
            say: "You published in June. By then there was only half a reef to publish about. They bought you a better boat. It’s called the Integrity. You didn’t choose it.",
            cash: 3000,
            standing: 6,
            spark: -18,
            mood: -10,
            did: "ma:june",
          },
        ],
      },
    }),
  },
  "ma-engine": {
    track: "marine",
    odds: 0.6,
    scene: ({ mate, able }) => ({
      title: "It’s started to smell of smoke",
      text: `You’re nine miles out in the small boat with ${mate}. The engine has died, the weather’s coming and water’s coming in where it shouldn’t. You could float for longer if you put the instruments over the side. They cost more than your house.`,
      answers: {
        over: [
          "Everything over the side",
          {
            say: `You threw in $200,000 of science, one box at a time. ${mate} read out the serial numbers. A trawler found you at dusk, sitting very high in the water, playing cards.`,
            standing: -6,
            mate: 10,
            mood: 6,
            did: "ma:boxes",
          },
        ],
        bail: [
          "Bail, and keep the boxes",
          able(55),
          {
            say: `You bailed for seven hours with a hard hat. You saved all of it. There was a number in box three that changed what anyone knew about the bay. ${mate} won’t go in a boat with you again.`,
            standing: 14,
            skill: 4,
            mate: -10,
            body: -5,
            did: "ma:bailed",
          },
          {
            say: `She went down under you, with the boxes. ${mate} couldn’t swim, and it hadn’t come up. You held ${mate}’s collar in your teeth. It was an hour. ${mate} says it was the best hour of the whole friendship, considering.`,
            body: -15,
            mate: 16,
            standing: -8,
            did: ["ma:collar", "MATE"],
          },
        ],
      },
    }),
  },

  "se-milk": {
    track: "security",
    odds: 0.8,
    scene: ({ boss }) => ({
      title: "Aisle nine",
      text: "A woman has walked out with four tins of baby formula under her coat. You’ve got her by the trolleys. She isn’t arguing. The baby’s looking at your badge. The camera over the door is looking at you.",
      answers: {
        go: [
          "Say “sorry, my mistake” and let her go",
          60,
          {
            say: "You let her go, and paid for the tins out of your own pocket. The camera was broken. You knew that. You’d been meaning to report it.",
            cash: -120,
            spark: 9,
            mood: 6,
            did: "se:milk",
            next: ["n:milk", 12],
          },
          {
            say: `You let her go. ${boss} played you the film with the sound off. “You waved at the baby,” ${boss} said.`,
            standing: -12,
            spark: 9,
            did: "se:milk",
            next: ["n:milk", 12],
          },
        ],
        hold: [
          "Bring her back in",
          {
            say: "The police took forty minutes. She fed the baby in your chair while you waited. You looked at the wall, and the wall had a poster about teamwork.",
            standing: 5,
            mood: -12,
            spark: -9,
          },
        ],
      },
    }),
  },
  "se-nap": {
    track: "security",
    odds: 0.7,
    scene: ({ able }) => ({
      title: "You only closed your eyes",
      text: "You closed your eyes at two. It’s ten to five. Every computer on the sixth floor has gone, and so has the big yellow painting from reception. There’s a chair pulled up in front of your desk. Somebody sat and looked at you for a while.",
      answers: {
        own: [
          "Ring it in and say you were asleep",
          50,
          {
            say: "They’d expected a better story, and so they believed you. You got a warning and a stool with no back. The painting turned up in a skip. It had been the wrong way up in reception for years.",
            standing: -10,
            spark: 4,
            did: "se:slept",
          },
          {
            say: "They thanked you for being honest and asked for the torch.",
            out: "sacked",
            mood: -8,
            did: "se:slept",
          },
        ],
        hit: [
          "Hit yourself on the head with the torch",
          able(50),
          {
            say: "You got four stitches, a bravery award and a fruit basket. The bishop wants to meet you. You’ve been asked to talk to schools.",
            body: -6,
            standing: 14,
            cash: 1000,
            did: "se:torch",
            next: ["n:torch", 4],
          },
          {
            say: "You hit yourself on the camera that you’d forgotten about. It’s a very clear picture. People have set it to music.",
            body: -6,
            out: "sacked",
            shunned: 2,
            mood: -6,
            did: "se:torch",
          },
        ],
      },
    }),
  },
  "se-star": {
    track: "security",
    odds: 0.65,
    scene: () => ({
      title: "She wants chips",
      text: "You’re guarding Coralie Bright, who’s sold out the stadium for four nights. It’s one in the morning. She’s wearing your coat, and she’s standing at the fire door. She hasn’t been outside without nine people since she was fifteen. She’d like some chips.",
      answers: {
        chips: [
          "Take her out for chips",
          75,
          {
            say: "Nobody looked. You sat on a wall by the bus station and she burned her mouth and said it was the best night of the tour. There’s a song about it. You’re “the coat”.",
            mood: 16,
            spark: 8,
            did: ["se:chips", "Coralie Bright"],
          },
          {
            say: "Somebody looked. Then four hundred people looked. You carried her back over one shoulder with the chips held above the crowd. The chips made it. Her manager hired someone taller.",
            mood: 8,
            standing: -10,
            body: -4,
            did: ["se:chips", "Coralie Bright"],
          },
        ],
        fetch: [
          "Go and get them for her",
          {
            say: "You queued for half an hour. When you got back she’d fallen asleep on the carpet by the door with your coat over her. You ate them quietly. They were very good chips.",
            standing: 4,
            mood: 3,
          },
        ],
      },
    }),
  },
  "se-atrium": {
    track: "security",
    odds: 0.7,
    scene: ({ boss }) => ({
      title: "The man under the fern",
      text: `It’s minus one outside. There’s a man asleep behind the big fern in the atrium. He’s folded his coat. The tenants have complained that he “lowers the tone of the fern”. ${boss} wants him out before eight.`,
      answers: {
        out: [
          "Wake him and walk him to the door",
          {
            say: "He apologised to you. He’d been an architect, he said. He’d done the stairs. He put his coat on slowly, and looked up at them on the way out.",
            standing: 5,
            mood: -14,
            spark: -10,
            did: "se:fern",
            next: ["n:fern", 2],
          },
        ],
        room: [
          "Put him in the boiler room and forget to write it down",
          75,
          {
            say: "He had the boiler room until the spring. He fixed the boiler. The bills went down so much that the building won a prize, and the man who owns it gave a speech about innovation.",
            spark: 12,
            mood: 10,
            did: ["se:boiler", "the architect"],
          },
          {
            say: `${boss} went down to look at the boiler. There was a rug, a lamp and a small table laid for two. You’d been having breakfast there.`,
            out: "sacked",
            spark: 12,
            did: ["se:boiler", "the architect"],
          },
        ],
      },
    }),
  },
  "se-camera": {
    track: "security",
    rank: 1,
    odds: 0.65,
    scene: ({ firm }) => ({
      title: "Camera fourteen",
      text: `Every night at nine the head of the bank you guard takes the lift to the roof, sits on an air vent and cries for eleven minutes. Then he puts his tie straight and goes down again. Tonight a man from a newspaper is offering $7,000 for camera fourteen. Nobody at ${firm} would ever know.`,
      answers: {
        sell: [
          "Sell the tape",
          {
            say: "It ran on a Sunday. The share price fell by a third. His daughter had been ill. That was on page six.",
            cash: 7000,
            spark: -18,
            mood: -10,
            did: "se:tape",
          },
        ],
        wipe: [
          "Wipe it, and point camera fourteen at the sky",
          {
            say: "You’ve got nine years of clouds on file. He found out, somehow. He’s never said. There’s a second cushion on the vent.",
            spark: 10,
            mood: 6,
            did: "se:clouds",
          },
        ],
        up: [
          "Go up there with two cups of tea",
          65,
          {
            say: "He moved over. You didn’t talk about it. It was every Tuesday after that, for years. When he retired he told a room full of bankers that his oldest friend worked nights.",
            spark: 12,
            mood: 10,
            standing: 6,
            did: "se:roof",
          },
          {
            say: "He asked how long you’d been watching. It wasn’t a good answer, however you said it.",
            standing: -8,
            mood: -5,
          },
        ],
      },
    }),
  },
  "se-real": {
    track: "security",
    odds: 0.7,
    scene: ({ mate, able }) => ({
      title: "The alarm’s gone off again",
      text: `The fire alarm has gone off every Wednesday for two years. It’s always toast. There are nineteen floors of people putting their coats on very slowly. ${mate} says to give it a minute. There’s a smell, and it isn’t toast.`,
      answers: {
        up: [
          "Run up the stairs and hit every door",
          able(65),
          {
            say: "Nineteen floors. You lost a shoe on eleven. They all stood in the car park and watched the sixteenth go orange. Somebody did a count and then did it again, smiling, because it was right.",
            body: -4,
            mood: 18,
            spark: 14,
            standing: 14,
            energy: -20,
            did: "se:nineteen",
          },
          {
            say: "You got to fourteen. The smoke was lower than you. A cleaner called Bettina dragged you down thirteen flights by the ankles and has been bought a great many drinks. Everybody got out. You cough when it’s cold.",
            body: -16,
            mood: 6,
            standing: 8,
            did: ["se:bettina", "Bettina"],
          },
        ],
        minute: [
          "Give it a minute",
          {
            say: "You gave it a minute. It was the lift motor, and it burned itself out by four minutes past. Nobody was hurt. You stood in the empty stairwell afterwards with your hand on the rail and worked out how long a minute is.",
            mood: -12,
            stress: 3,
            spark: -6,
            did: "se:minute",
          },
        ],
      },
    }),
  },
};
