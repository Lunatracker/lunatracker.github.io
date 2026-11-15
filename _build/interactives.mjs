// Content for the Interactives section. Ported from All About You: The Puberty
// App (the Phaser scenes FRS, hormones, hormoneFunction, femaleChanges, period
// and emotions). `kind` picks the template in build.mjs and the setup function
// in interactives.js. The copy leaves out the puberty app's references to sex.

const sources = {
  femaleRepro: {
    url: "https://kidshealth.org/en/teens/female-repro.html",
    label: "TeenHealth",
  },
  puberty: {
    url: "https://kidshealth.org/en/teens/puberty.html",
    label: "TeenHealth",
  },
  endocrine: {
    url: "https://kidshealth.org/en/teens/endocrine.html",
    label: "TeenHealth",
  },
  menstruation: {
    url: "https://kidshealth.org/en/teens/menstruation.html",
    label: "TeenHealth",
  },
};

export const interactives = [
  {
    slug: "reproductive-system",
    kind: "frs",
    card: "Reproductive System",
    title: "The Female Reproductive System",
    seoTitle: "Female Reproductive System: Tap-to-Explore Diagram",
    blurb: "Tap each part or label to find out what it does.",
    metaDescription:
      "A labeled, tap-to-explore diagram of the fallopian tubes, ovaries, uterus, cervix and vagina, with answers to common questions. Made for teens and tweens.",
    color: "pastelRed",
    icon: "humanHandsdown",
    image: "images/learn/body/FRSdiagram.png",
    source: sources.femaleRepro,
    introTitle: "Female reproductive system",
    intro: "Tap on each part or label to learn what it does.",
    // `box` is in the diagram's 721 × 596 space (as in the Learn article);
    // `label` (its center) and `line` are in the torso picture's 1718 × 1219.
    parts: [
      {
        id: "ft",
        name: "Fallopian tube",
        title: "Fallopian tubes",
        img: "images/learn/body/FT.png",
        box: [0, 6.95, 721, 227.1],
        label: [257, 612],
        line: [257, 548, 262, 330],
        text: "The fallopian tubes are a passage from the ovary to the uterus.\n\nEach cycle, an egg travels along one of them.",
      },
      {
        id: "ovaries",
        name: "Ovary",
        title: "Ovaries",
        img: "images/learn/body/ovaries.png",
        box: [60.7, 158.05, 598.4, 96.6],
        label: [535, 748],
        line: [535, 712, 420, 450],
        text: "The ovaries make eggs and hormones (like estrogen).\n\nOne egg is released each menstrual cycle (about once per month).",
      },
      {
        id: "uterus",
        name: "Uterus",
        title: "Uterus",
        img: "images/learn/body/uterus.png",
        box: [228.6, 81.35, 265.3, 326.6],
        label: [1400, 616],
        line: [1290, 616, 1040, 500],
        text: "The uterus is where a growing baby develops during pregnancy.\n\nEach cycle, a lining builds up on the inside. If there is no pregnancy, the lining gets shed and leaves the body during the period.",
      },
      {
        id: "cervix",
        name: "Cervix",
        title: "Cervix",
        img: "images/learn/body/cervix.png",
        box: [312.4, 407, 99.2, 41.5],
        label: [1400, 791],
        line: [1290, 791, 950, 806],
        text: "The cervix is a gateway to the uterus.",
      },
      {
        id: "vagina",
        name: "Vagina",
        title: "Vagina",
        img: "images/learn/body/vagina.png",
        box: [304.1, 404.75, 112.5, 187.7],
        label: [1400, 968],
        line: [1290, 968, 945, 968],
        text: "The vagina is a passage for period flow, and for a baby during birth.",
      },
    ],
    questions: [
      {
        q: "What is the womb?",
        a: "\"Womb\" is another name for the uterus. Usually the word womb is used when talking about where a baby develops during pregnancy.",
      },
      {
        q: "Can you feel it when the egg leaves the ovary?",
        a: "Some people can feel ovulation (the egg leaving the ovary), and some people cannot. You will figure out what is normal for your body.",
      },
      {
        q: "I thought the vagina was on the outside.",
        a: "The outside part of the female genitals does often get called the vagina. But it also has another name: the vulva.",
      },
    ],
  },
  {
    slug: "how-puberty-begins",
    kind: "begins",
    card: "How Puberty Begins",
    title: "How Does Puberty Begin?",
    seoTitle: "How Does Puberty Start? An Interactive Look at Hormones",
    blurb: "Send hormone messengers from the brain to the body and see how puberty gets started.",
    metaDescription:
      "How does the body know when to start puberty? Tap the brain to make a hormone, send it to the body, and see how the message spreads. For teens and tweens.",
    color: "blue",
    icon: "calendarStar",
    image: "images/interactives/girl.png",
    source: sources.puberty,
    steps: {
      start:
        "How does the body know when to start puberty?\n\nIt all starts in the brain. The brain tells the body to start puberty by making a tiny messenger called a hormone.\n\nTap a brain to make a hormone messenger!",
      hormone: "Now tap on a hormone to send the message to the body to start puberty.",
      body: "The hormones travel from the brain to the ovaries in females and the testicles in males.\n\nThese then send messages to the rest of the body to start puberty. How? By making hormones of their own!\n\nTap anywhere on a body to send out more hormone messengers.",
      end: "You're all ready for puberty!\n\nKeep tapping to send more messengers, or start over to watch the message travel again.",
    },
    questions: [
      {
        q: "When does puberty start?",
        a: "Puberty usually begins between ages 9–16. It is perfectly normal for one person to start puberty before 10, and their friend or classmate to start in their teens. Everyone ends up going through the changes at some point and comes out as a normal adult.",
      },
      {
        q: "How long does puberty last?",
        a: "Puberty can last anywhere from 2–5 years. That is for all the changes to happen. That might seem like a long time, but it won't \"feel\" the same for that entire time. Some of the changes are slow, and others are fast. Things that might sound scary now will feel normal soon.",
      },
      {
        q: "Why is going through puberty different for everyone?",
        a: "The important thing to know is that everyone's puberty is normal for them. Even though everyone is different, that is totally normal when it comes to puberty. It is important to remember that you and other people your age are going through the same things, and to be nice to each other. There's a lot that's the same for everyone going through puberty (getting taller, feeling new feelings), and a lot that is different (when the changes happen or exactly how tall you get).",
      },
      {
        q: "What if I am intersex?",
        a: "That's a cool thing to know about yourself! Intersex people are born with characteristics that aren't exclusively male or female. There are a lot of ways someone can be intersex. If you are intersex, you may go through some changes and not others. A doctor may be able to help you direct puberty the way you want it to go. But being intersex is healthy, and only you get to decide what happens to your body.",
      },
    ],
  },
  {
    slug: "what-is-a-hormone",
    kind: "hormone",
    card: "What Is a Hormone?",
    title: "What Is a Hormone?",
    seoTitle: "What Is a Hormone? Interactive Lock-and-Key Activity",
    blurb: "Make a hormone, drag it to a cell, and find out why only some cells get the message.",
    metaDescription:
      "Hormones are the body's messengers. Make one, drag it to a cell, and see why a hormone only works on a cell with a receptor that fits it. For teens and tweens.",
    color: "orange",
    icon: "hexagon",
    image: "images/learn/hormone.png",
    source: sources.endocrine,
    text: {
      intro:
        "Parts of the body need to send messages to each other. They do it using hormones.\n\nTap a cell on the left to make a hormone, then drag it to a cell on the right to send a message. What needs to be true for the cell to \"receive\" the message?",
      made: "A hormone! Drag it to one of the cells on the right. Or tap the hormone, then tap a cell.",
      match:
        "Message received! The hormone fits the receptor on this cell, like a key in a lock, so the cell lights up and gets the message.",
      wrong:
        "That hormone doesn't fit this cell's receptor, so the cell can't receive the message. Try the other cell.",
      done: "The hormone did its job and broke down, and the cell went quiet again. Make another one!",
    },
    questions: [
      {
        q: "So what is a hormone?",
        a: "A hormone is a tiny chemical messenger. One part of the body makes it, and it travels to another part of the body to tell it what to do.",
      },
      {
        q: "Why does a hormone only work on some cells?",
        a: "A cell can only receive a hormone's message if it has a receptor that fits that hormone, like a lock that only opens for the right key. That is how one hormone can change some parts of the body and leave the others alone.",
      },
    ],
  },
  {
    slug: "puberty-changes",
    kind: "changes",
    card: "Changes of Puberty",
    title: "The Changes of Puberty",
    seoTitle: "Puberty Changes in Girls: Interactive Body Guide",
    blurb: "Drag estrogen and testosterone to the body and see which changes each one starts.",
    metaDescription:
      "Drag hormones to the body to trigger the changes of puberty in females: breasts, hips, a growth spurt, body hair, sweat, discharge and periods.",
    color: "green",
    icon: "star",
    image: "images/interactives/girl-changes.png",
    source: sources.puberty,
    intro:
      "Different parts of the body are \"listening\" for hormone messages and waiting to change.\n\nDrag the hormones to each body part to trigger the changes of puberty.",
    text: {
      empty: "Nothing has changed here yet. Bring a hormone that fits this receptor to deliver the message.",
      wrongEstrogen: "Estrogen doesn't fit that receptor. Look for a receptor with a matching shape.",
      wrongTestosterone: "Testosterone doesn't fit that receptor. Look for a receptor with a matching shape.",
      done: "You triggered all six changes! Tap any of them to read about it again.",
    },
    // Receptor spots are in the stage's 749 × 1252 space (the girl is 449 wide,
    // 150 in from the left), worked out from the Phaser scene.
    receptors: [
      {
        id: "breasts",
        title: "Breasts",
        type: "estrogen",
        at: [617, 537],
        angle: 12,
        text: "Often, one of the first signs of puberty is a \"breast bud,\" a small lump behind the nipple that leads to the development of breasts.",
      },
      {
        id: "genitals",
        title: "Genitals",
        type: "estrogen",
        at: [544.5, 860],
        angle: 33,
        text: "The vulva, or the outside part of the genitals (sometimes what gets called the vagina), gets bigger.\n\nThe vagina makes a fluid to clean itself.\n\nPeriods, or the menstrual cycle, also start.",
      },
      {
        id: "hair",
        title: "Body hair",
        type: "testosterone",
        at: [617.7, 1060],
        angle: 0,
        text: "More hair starts to grow all around the body, like the arms and legs.\n\nNew hair (called pubic hair) grows around the genitals, and in the armpits.",
      },
      {
        id: "growth",
        title: "Growth spurt",
        type: "estrogen",
        at: [112.1, 1045],
        angle: 180,
        text: "There is a \"growth spurt,\" or a time when you get taller pretty quickly. You might notice that you need to get new clothes.",
      },
      {
        id: "hips",
        title: "Hips",
        type: "estrogen",
        at: [93.7, 807.4],
        angle: 151,
        text: "Females develop wider hips.",
      },
      {
        id: "sweat",
        title: "Sweat and skin",
        type: "testosterone",
        at: [107.2, 594.6],
        angle: 145,
        text: "Sweat changes and gets more smelly. Many people wear deodorant to stop the smell.\n\nThe new sweat causes acne (pimples), another perfectly normal part of puberty.",
      },
    ],
    questions: [
      {
        q: "Is there an order to the changes of puberty?",
        a: "Everyone is different, but usually one of the first signs of puberty in females is a breast bud, or a small lump behind the nipple that leads to the development of breasts. Then you might notice vaginal discharge, pubic hair and a growth spurt. It is perfectly normal for these changes to happen \"out of order\" though.",
      },
      {
        q: "I thought only males have testosterone? Do females have it too?",
        a: "Both females and males make both estrogen and testosterone. They are both important for changes during puberty, as you can see in the activity. In fact, that is part of the reason it is normal for some girls to go through what usually get labeled as \"male\" changes. For example, some girls grow a small amount of hair on the face during puberty. It usually goes away.",
      },
      {
        q: "Is it normal for my breasts to be different sizes?",
        a: "Yes, breasts can be different sizes, and can grow at different rates during puberty.",
      },
      {
        q: "What is a bra?",
        a: "A bra is a piece of clothing that supports the breasts. Some people choose to wear one, and others don't. It is up to you if you choose to wear a bra, and when you decide to start.",
      },
      {
        q: "Sometimes there's a milky liquid in my underwear. Is that normal?",
        a: "Totally. The vagina makes a fluid to clean itself. Sometimes it ends up in the underwear. The fluid is called discharge. It can look different at different times of the menstrual cycle.",
      },
      {
        q: "What is the purpose of the new sweat?",
        a: "It is mostly there to protect your skin. Many people like to wear deodorant to stop it from smelling. No reason to wait to get into the habit!",
      },
    ],
  },
  {
    slug: "menstrual-cycle",
    kind: "cycle28",
    card: "The Cycle, Day by Day",
    title: "The Menstrual Cycle, Day by Day",
    seoTitle: "Menstrual Cycle Day by Day: Interactive 28-Day Wheel",
    blurb: "Tap any day of the cycle and watch what the uterus and ovaries are doing.",
    metaDescription:
      "Tap any day on a 28-day wheel to watch the uterus lining shed and rebuild and the egg leave the ovary. An interactive menstrual cycle for teens and tweens.",
    color: "purple",
    icon: "circleSlice8",
    image: "images/learn/cycle/ovulation.png",
    source: sources.menstruation,
    intro:
      "Tap on a day of the menstrual cycle and watch what happens in the picture.\n\nThe menstrual cycle is a set of changes in the female reproductive system. Each cycle, a lining builds up on the uterus. If there is no pregnancy, the lining is shed, and some of it leaves the body during the period.\n\nJust like a day, week, or year, when one menstrual cycle ends another begins.",
    phases: [
      {
        id: "period",
        from: 1,
        to: 5,
        label: "Period",
        text: "The lining of the uterus is shed, and some of it leaves the body through the vagina. This is the period. Day 1 of the cycle is the first day of the period.",
      },
      {
        id: "lining",
        from: 6,
        to: 14,
        label: "Lining builds",
        text: "The period is over, and a new lining starts to build up on the inside of the uterus. An egg is waiting in the ovary.",
      },
      {
        id: "ovulation",
        from: 15,
        to: 15,
        label: "Ovulation",
        text: "The egg leaves the ovary and moves into the fallopian tube. The egg leaving the ovary is called ovulation. It happens about halfway through the cycle.",
      },
      {
        id: "dissolve",
        from: 16,
        to: 16,
        label: "Egg dissolves",
        text: "If there is no pregnancy, the egg dissolves about a day after it leaves the ovary. It does not leave the body with the period.",
      },
      {
        id: "lining",
        from: 17,
        to: 28,
        label: "Lining builds",
        text: "The lining keeps getting thicker. If there is no pregnancy, it will be shed, and the next period starts a new cycle at day 1.",
      },
    ],
    note: "28 days is only an average. Cycles can be shorter or longer, and yours may change from one to the next.",
    questions: [
      {
        q: "When will I get my first period?",
        a: "It's hard to know exactly when your first period will come. It may happen around the same age that your mom or sisters first got theirs. When it does happen, you can talk to a trusted adult like a parent, teacher, or school nurse to get a hygiene product like a pad. You can also keep a pad in your backpack so you are prepared no matter when it comes. Friends are usually supportive and willing to share period products.",
      },
      {
        q: "Is there a lot of blood?",
        a: "Every person is different, and some people have heavier period flows than others. It may be helpful to know that the blood doesn't come out all at once, usually less than a teaspoon (3–5 milliliters) at a time. You may notice the blood seems a bit \"chunky,\" which is normal.",
      },
      {
        q: "How often will I get my period?",
        a: "It can vary. Every 28 days is just the average (in fact, only around 15% of women actually have cycles that are exactly that long). \"Normal\" periods means normal for your body. Especially at the beginning, each cycle may be different and can be anywhere from 20–45 days apart. You may even skip periods. Later they will become more regular. You can keep track of your periods in your calendar to help know when the next one is coming.",
      },
      {
        q: "How long is each period?",
        a: "Again, everyone is different, but they can be anywhere from 2–7 days.",
      },
      {
        q: "What is a tampon? A pad?",
        a: "There are a lot of period products to stop the blood from getting on your clothes. Pads go in the underwear and catch the blood, and tampons go in the vagina and soak up the blood.",
      },
      {
        q: "Does the egg leave the body with the period?",
        a: "No. The egg dissolves about 24 hours after it leaves the ovary. The egg leaves the ovary halfway through the cycle, at the opposite time that the period happens. The egg leaving the ovary is called ovulation.",
      },
    ],
  },
  {
    slug: "feelings",
    kind: "feelings",
    card: "New Feelings",
    title: "Why All These New Feelings?",
    seoTitle: "Puberty Feelings: Interactive Sorting Activity for Teens",
    blurb: "Tap the brain to make a feeling, then sort it into excited, unsure or nervous. No wrong answers.",
    metaDescription:
      "New thoughts and feelings are a big part of puberty. Tap the brain to make one, then sort it into excited, unsure or nervous. There are no wrong answers.",
    color: "pink",
    icon: "emoticonHappy",
    image: "images/interactives/brain.png",
    intro:
      "New thoughts and feelings are an exciting part of puberty. But they can also feel a bit scary.\n\nTap on the brain to make a feeling, then drag it into the box you think it belongs in. There are no right or wrong answers!",
    boxes: [
      { id: "excited", title: "I'm excited about…" },
      { id: "unsure", title: "I'm unsure about…" },
      { id: "nervous", title: "I'm nervous about…" },
    ],
    emotions: [
      "New ways of thinking",
      "New hobbies",
      "New likes and dislikes",
      "Changing friendships",
      "Discovering who you are",
      "Being sad sometimes",
      "Expressing yourself",
      "Uncertainty",
      "Self confidence",
      "Crushes",
      "Making your own choices",
    ],
    done: "You sorted them all! Did some feelings fit in more than one box? You can keep moving them around.",
    questions: [
      {
        q: "I'm feeling overwhelmed. What should I do?",
        a: "It makes sense to feel overwhelmed sometimes, and it's okay not to be okay some of the time. Try reaching out to a trusted adult like a parent, relative, or teacher for advice. Sometimes even just sharing what is going on inside helps. Social workers are also great resources. You might have one at your school, or your guardian can put you in touch with one. You can also take time to do things you like to do, like sports or hanging with friends.",
      },
      {
        q: "What do I do about a crush?",
        a: "Crushes can be intense. You might find yourself constantly thinking about a person. It could be about someone you know, like a classmate, or someone you don't know, like a celebrity. It is totally okay to feel a crush, but recognize that it is just that: a feeling. If it is someone you know, you can tell them you have a crush on them if you want. Just remember, you can't control how another person feels, and if they don't feel the same way, it isn't personal.",
      },
      {
        q: "Some of my old friends aren't my friends anymore.",
        a: "Changing friendship is one of the biggest challenges of puberty. As you discover your identity (what you like and don't like), it will change who you want to be friends with, which is okay. You will find the group of people you like to hang out with, and if you haven't yet, you will as life continues to grow and change.",
      },
      {
        q: "Aren't some of these feelings opposites of each other, like \"self confidence\" and \"uncertainty\"?",
        a: "Definitely! Humans are complex, and you will feel different things at different times. That is okay, and just another part of becoming an adult.",
      },
    ],
  },
];
