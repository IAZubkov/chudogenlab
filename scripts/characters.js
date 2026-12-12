// Draft profiles. Each key matches the filename of the character's WebP portrait.
const characterProfiles = {
    "chudogen-referens": {
        name: "Chudogen",
        nickname: "The Master of Chaos",
        bio: "The brilliant but unpredictable inventor at the heart of Chudogen Lab. His curiosity turns ordinary situations into extraordinary adventures. No matter how chaotic things get, Chudogen never gives up.",
        traits: ["Creative", "Curious", "Reckless"],
        talent: "Turning simple ideas into spectacular disasters.",
        quote: "What could possibly go wrong?"
    },
    bear: {
        name: "Bear",
        nickname: "The Gentle Giant",
        bio: "Strong, good-natured and surprisingly calm, Bear often finds himself caught up in Chudogen’s unpredictable adventures. His enormous strength is matched by his generous heart.",
        traits: ["Strong", "Kind", "Easygoing"],
        talent: "Handling enormous problems with remarkable patience.",
        quote: "How hard can it be?"
    },
    boss: {
        name: "Boss Boar",
        nickname: "The Money Boss",
        bio: "Ambitious, wealthy and obsessed with profit, Boss Boar sees a business opportunity in almost everything. He prefers counting money while everyone else does the hard work.",
        traits: ["Greedy", "Ambitious", "Authoritative"],
        talent: "Turning someone else’s hard work into his own profit.",
        quote: "Time is money!"
    },
    "chudogen-girl": {
        name: "Chudogen’s Girl",
        nickname: "The Heart of Chaos",
        bio: "Charming, expressive and independent, she brings warmth and personality to Chudogen’s chaotic world. Life with an unpredictable inventor is never quite what she expects.",
        traits: ["Charming", "Expressive", "Caring"],
        talent: "Bringing a little harmony into complete chaos.",
        quote: "Oh, Chudogen!"
    },
    dantist: {
        name: "Dentist",
        nickname: "The Mad Dentist",
        bio: "An eccentric dental specialist with an unconventional approach to his profession. His confidence and unpredictable methods make even an ordinary dental appointment an extraordinary experience.",
        traits: ["Eccentric", "Confident", "Unpredictable"],
        talent: "Turning dental appointments into unforgettable adventures.",
        quote: "Open wide!"
    },
    eagle: {
        name: "Eagle",
        nickname: "The Fearless Wing",
        bio: "Powerful, fearless and incredibly confident, Eagle is one of Chudogen’s closest adventure companions. His impulsive decisions often create more trouble than they solve.",
        traits: ["Strong", "Fearless", "Impulsive"],
        talent: "Making every situation more extreme.",
        quote: "I’ve got this!"
    },
    "eagle-frien2": {
        name: "Eagle Friend",
        nickname: "The Chill Wing",
        bio: "Relaxed and effortlessly cool, this stylish eagle brings a different energy to the Chudogen universe. Even when everything goes wrong, he prefers to enjoy the moment.",
        traits: ["Relaxed", "Friendly", "Cool"],
        talent: "Staying calm when everyone else panics.",
        quote: "Relax, everything’s cool."
    },
    "eagle-friend2": {
        name: "Punk Eagle",
        nickname: "The Rebel",
        bio: "Bold, energetic and impossible to ignore, Punk Eagle follows his own rules. His rebellious attitude and distinctive style make him stand out wherever he goes.",
        traits: ["Rebellious", "Bold", "Energetic"],
        talent: "Turning ordinary moments into wild experiences.",
        quote: "Rules are overrated!"
    },
    "eagle-girl": {
        name: "Eagle’s Girl",
        nickname: "The Queen of Style",
        bio: "Elegant, confident and full of personality, she brings sophistication to the unpredictable world of Chudogen Lab. She knows her worth and is never afraid to show it.",
        traits: ["Elegant", "Confident", "Independent"],
        talent: "Looking stylish in any situation.",
        quote: "Style is everything."
    },
    "fit-girl": {
        name: "Fitness Girl",
        nickname: "The Fitness Queen",
        bio: "Energetic and determined, Fitness Girl is passionate about training and healthy living. She believes every challenge is an opportunity to become stronger.",
        traits: ["Athletic", "Motivated", "Determined"],
        talent: "Turning everyday activities into fitness challenges.",
        quote: "One more rep!"
    },
    ghost: {
        name: "Ghost",
        nickname: "The Friendly Phantom",
        bio: "A mysterious supernatural character with a surprisingly playful personality. Although his appearance can be frightening, he brings an unusual sense of humor to the Chudogen universe.",
        traits: ["Mysterious", "Playful", "Unpredictable"],
        talent: "Appearing when nobody expects him.",
        quote: "Surprise!"
    },
    golub: {
        name: "Pigeon",
        nickname: "The Street Philosopher",
        bio: "A street-smart pigeon with a distinctive attitude and a sharp eye for everything happening around him. He always seems to have his own opinion about the chaos unfolding nearby.",
        traits: ["Observant", "Clever", "Street-smart"],
        talent: "Finding his way through any urban adventure.",
        quote: "I’ve seen it all."
    },
    gorila: {
        name: "Gorilla",
        nickname: "The Street Driver",
        bio: "Powerful and serious, Gorilla brings strength and a commanding presence to the streets of Chudogen Lab. Even the most unusual passengers and situations rarely surprise him.",
        traits: ["Strong", "Serious", "Composed"],
        talent: "Keeping his cool in the middle of complete madness.",
        quote: "Get in."
    },
    optofolos: {
        name: "Optofolos",
        nickname: "The Mystery Giant",
        bio: "A distinctive and mysterious member of the Chudogen universe. His unusual appearance makes him impossible to overlook, while much of his personality remains a mystery.",
        traits: ["Mysterious", "Unique", "Unpredictable"],
        talent: "Making an unforgettable first impression.",
        quote: "Expect the unexpected."
    },
    panda: {
        name: "Panda",
        nickname: "The Chill Master",
        bio: "Cheerful, relaxed and always ready to enjoy life, Panda loves good food and comfortable moments. He brings positive energy wherever he goes, even when surrounded by absolute chaos.",
        traits: ["Cheerful", "Relaxed", "Friendly"],
        talent: "Finding something enjoyable in every situation.",
        quote: "Life is better with snacks."
    },
    tiger: {
        name: "Tiger",
        nickname: "The Alpha",
        bio: "Strong, ambitious and self-assured, Tiger carries himself with natural confidence. His determined personality and distinctive style make him a commanding presence in the Chudogen universe.",
        traits: ["Confident", "Ambitious", "Determined"],
        talent: "Taking control of challenging situations.",
        quote: "Leave it to me."
    }
};

const cards = [...document.querySelectorAll(".character-card")];
const dialog = document.querySelector("#character-dialog");
const image = document.querySelector("#dialog-image");
const name = document.querySelector("#dialog-name");
const nickname = document.querySelector("#dialog-nickname");
const bio = document.querySelector("#dialog-bio");
const details = document.querySelector("#dialog-details");
const traits = document.querySelector("#dialog-traits");
const talent = document.querySelector("#dialog-talent");
const quote = document.querySelector("#dialog-quote");
const closeButton = dialog.querySelector(".close-dialog");
let activeIndex = 0;

function showProfile(index) {
    activeIndex = (index + cards.length) % cards.length;
    const card = cards[activeIndex];
    const source = card.dataset.image;
    const key = source.split("/").pop().replace(/\.webp$/, "");
    const profile = Object.hasOwn(characterProfiles, key) ? characterProfiles[key] : null;
    const displayName = profile?.name || card.querySelector("h2")?.textContent || card.dataset.name || "Character";
    const localize = (value, key = value) => value ? (window.ChudogenI18n?.translate(key) || value) : "";
    const esTraitKeys = {
        "eagle-girl": { Confident: "ES trait: Eagle’s Girl: Confident" },
        "fit-girl": { Determined: "ES trait: Fitness Girl: Determined" },
    };

    image.src = source;
    image.alt = displayName;
    name.textContent = displayName;
    nickname.textContent = localize(profile?.nickname);
    nickname.hidden = !nickname.textContent;
    bio.textContent = localize(profile?.bio || "Profile coming soon.");
    details.hidden = !profile;
    traits.replaceChildren(...(profile?.traits || []).map(trait => {
        const item = document.createElement("li");
        const traitKey = window.ChudogenI18n?.getLanguage() === "es-ES" ? esTraitKeys[key]?.[trait] : null;
        item.textContent = localize(trait, traitKey || trait);
        return item;
    }));
    talent.textContent = localize(profile?.talent);
    quote.textContent = localize(profile?.quote);
    dialog.scrollTop = 0;
}

document.addEventListener("chudogen:languagechange", () => {
    if (dialog.open) showProfile(activeIndex);
});

cards.forEach((card, index) => {
    card.addEventListener("click", () => {
        showProfile(index);
        dialog.showModal();
        dialog.scrollTop = 0;
    });
});

document.querySelector("#previous-character").addEventListener("click", () => showProfile(activeIndex - 1));
document.querySelector("#next-character").addEventListener("click", () => showProfile(activeIndex + 1));
closeButton.addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
});
dialog.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    showProfile(activeIndex + (event.key === "ArrowRight" ? 1 : -1));
});
