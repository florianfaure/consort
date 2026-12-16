"use client";

import * as React from "react";
import {
  Ball,
  Clock,
  Flag,
  Heart,
  Lightbulb,
  Paw,
  Pizza,
  Plane,
  Search,
  Smile,
} from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { Input } from "@/registry/consort/components/input";
import { Tooltip } from "@/registry/consort/components/tooltip";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

/**
 * The emojis, a few hundred of the most used, by category: one per line, as
 * `emoji|name|other words to find it by`. Not the whole Unicode list: a picker of every emoji is
 * a long scroll to the one you meant.
 */
const DATA = {
  people: `😀|grinning face|smile happy
😃|smiling face with big eyes|happy joy
😄|smiling face with smiling eyes|happy laugh
😁|beaming face|grin happy
😆|grinning squinting face|laugh lol
😅|grinning face with sweat|relief nervous
🤣|rolling on the floor laughing|lol rofl
😂|face with tears of joy|laugh lol cry
🙂|slightly smiling face|smile
🙃|upside-down face|silly sarcasm
😉|winking face|wink flirt
😊|smiling face with smiling eyes|blush happy
😇|smiling face with halo|angel innocent
🥰|smiling face with hearts|love adore
😍|smiling face with heart-eyes|love crush
🤩|star-struck|wow amazing
😘|face blowing a kiss|kiss love
😋|face savoring food|yum tasty
😛|face with tongue|tongue playful
😜|winking face with tongue|crazy joke
🤪|zany face|crazy goofy
🤗|smiling face with open hands|hug
🤭|face with hand over mouth|oops giggle
🤫|shushing face|quiet secret
🤔|thinking face|hmm think
🫡|saluting face|salute yes
🤐|zipper-mouth face|secret quiet
😐|neutral face|meh
😑|expressionless face|blank
😶|face without mouth|speechless
🫠|melting face|melt embarrassed
😏|smirking face|smirk smug
😒|unamused face|meh annoyed
🙄|face with rolling eyes|eyeroll whatever
😬|grimacing face|awkward eek
😮‍💨|face exhaling|sigh relief
😌|relieved face|calm content
😔|pensive face|sad
😪|sleepy face|tired
😴|sleeping face|sleep zzz
😷|face with medical mask|sick mask
🤒|face with thermometer|sick ill
🥵|hot face|heat sweat
🥶|cold face|freezing
🥴|woozy face|dizzy drunk
🤯|exploding head|mind blown shocked
🥳|partying face|party celebrate birthday
😎|smiling face with sunglasses|cool
🤓|nerd face|geek
🧐|face with monocle|curious inspect
😕|confused face|confused
😟|worried face|worry
🙁|slightly frowning face|sad
😮|face with open mouth|wow surprise
😲|astonished face|shocked
🥺|pleading face|please puppy eyes
🥹|face holding back tears|touched grateful
😢|crying face|sad tear
😭|loudly crying face|sob cry
😱|face screaming in fear|scream scared
😤|face with steam from nose|frustrated proud
😡|enraged face|angry mad
🤬|face with symbols on mouth|swear angry
💀|skull|dead lol
👻|ghost|boo halloween
🤖|robot|bot ai
💩|pile of poo|poop
👋|waving hand|hello hi bye
🤚|raised back of hand|stop
✋|raised hand|high five stop
👌|ok hand|okay perfect
🤌|pinched fingers|italian what
✌️|victory hand|peace
🤞|crossed fingers|luck hope
🫶|heart hands|love thanks
🤙|call me hand|shaka
👈|backhand index pointing left|left
👉|backhand index pointing right|right
👆|backhand index pointing up|up
👇|backhand index pointing down|down
👍|thumbs up|yes like agree +1
👎|thumbs down|no dislike -1
✊|raised fist|power
👊|oncoming fist|punch bump
👏|clapping hands|clap bravo applause
🙌|raising hands|hooray celebrate
👐|open hands|hug
🤝|handshake|deal agree
🙏|folded hands|please thanks pray
✍️|writing hand|write
💪|flexed biceps|strong muscle
🧠|brain|smart think
👀|eyes|look see watching
👁️|eye|see
🫡|saluting face|respect
🙋|person raising hand|question me
🤷|person shrugging|shrug dunno
🤦|person facepalming|facepalm ugh
🙇|person bowing|sorry thanks
💃|woman dancing|dance party
🕺|man dancing|dance party`,
  nature: `🐶|dog face|puppy pet
🐱|cat face|kitten pet
🐭|mouse face|mouse
🐹|hamster|pet
🐰|rabbit face|bunny
🦊|fox|fox
🐻|bear|bear
🐼|panda|panda
🐨|koala|koala
🐯|tiger face|tiger
🦁|lion|lion
🐮|cow face|cow
🐷|pig face|pig
🐸|frog|frog
🐵|monkey face|monkey
🙈|see-no-evil monkey|oops shy
🙉|hear-no-evil monkey|monkey
🐔|chicken|chicken
🐧|penguin|penguin
🐦|bird|bird
🦆|duck|duck
🦉|owl|owl
🦄|unicorn|unicorn magic
🐝|honeybee|bee
🦋|butterfly|butterfly
🐌|snail|slow
🐢|turtle|slow
🐍|snake|snake
🐙|octopus|octopus
🐳|spouting whale|whale
🐬|dolphin|dolphin
🐟|fish|fish
🦈|shark|shark
🦖|t-rex|dinosaur
🌵|cactus|desert plant
🌲|evergreen tree|tree
🌳|deciduous tree|tree
🌴|palm tree|beach tropical
🌱|seedling|plant grow
🍀|four leaf clover|luck
🍁|maple leaf|autumn fall
🍂|fallen leaf|autumn
🌸|cherry blossom|flower spring
🌹|rose|flower love
🌻|sunflower|flower
🌷|tulip|flower
💐|bouquet|flowers
🌞|sun with face|sunny
🌙|crescent moon|moon night
⭐|star|star
🌟|glowing star|star shine
✨|sparkles|shiny magic new
⚡|high voltage|lightning zap
🔥|fire|hot lit flame
🌈|rainbow|rainbow pride
☀️|sun|sunny weather
⛅|sun behind cloud|cloudy
🌧️|cloud with rain|rain
❄️|snowflake|snow cold winter
☃️|snowman|winter
🌊|water wave|wave ocean sea
💧|droplet|water`,
  food: `🍏|green apple|apple fruit
🍎|red apple|apple fruit
🍐|pear|fruit
🍊|tangerine|orange fruit
🍋|lemon|fruit sour
🍌|banana|fruit
🍉|watermelon|fruit summer
🍇|grapes|fruit
🍓|strawberry|fruit
🫐|blueberries|fruit
🍒|cherries|fruit
🍑|peach|fruit
🥭|mango|fruit
🍍|pineapple|fruit
🥥|coconut|fruit
🥝|kiwi fruit|fruit
🍅|tomato|vegetable
🥑|avocado|vegetable
🥦|broccoli|vegetable
🥕|carrot|vegetable
🌽|ear of corn|corn
🌶️|hot pepper|spicy chili
🥐|croissant|bread breakfast
🥖|baguette bread|bread french
🧀|cheese wedge|cheese
🥚|egg|egg breakfast
🍳|cooking|egg breakfast
🥞|pancakes|breakfast
🥓|bacon|breakfast
🍔|hamburger|burger
🍟|french fries|fries
🍕|pizza|pizza
🌭|hot dog|hotdog
🥪|sandwich|lunch
🌮|taco|mexican
🌯|burrito|mexican
🥗|green salad|salad healthy
🍝|spaghetti|pasta
🍜|steaming bowl|ramen noodles
🍣|sushi|sushi japanese
🍱|bento box|lunch japanese
🍦|soft ice cream|ice cream dessert
🍩|doughnut|donut dessert
🍪|cookie|cookie dessert
🎂|birthday cake|cake birthday
🍰|shortcake|cake dessert
🧁|cupcake|cake dessert
🍫|chocolate bar|chocolate
🍬|candy|sweet
🍿|popcorn|movie snack
☕|hot beverage|coffee tea
🍵|teacup without handle|tea matcha
🧋|bubble tea|boba
🥤|cup with straw|soda drink
🍺|beer mug|beer cheers
🍻|clinking beer mugs|cheers beer
🥂|clinking glasses|cheers champagne toast
🍷|wine glass|wine
🍸|cocktail glass|cocktail drink`,
  activities: `⚽|soccer ball|football sport
🏀|basketball|sport
🏈|american football|sport
⚾|baseball|sport
🎾|tennis|sport
🏐|volleyball|sport
🏉|rugby football|sport
🏓|ping pong|table tennis
🏸|badminton|sport
⛳|flag in hole|golf
🥊|boxing glove|boxing fight
🛹|skateboard|skate
⛷️|skier|ski snow
🏂|snowboarder|snow
🏄|person surfing|surf
🏊|person swimming|swim
🚴|person biking|bike cycling
🧘|person in lotus position|yoga calm
🏋️|person lifting weights|gym workout
🏃|person running|run jog
🏆|trophy|win champion
🥇|1st place medal|gold first win
🥈|2nd place medal|silver second
🥉|3rd place medal|bronze third
🏅|sports medal|medal
🎯|bullseye|target goal
🎮|video game|gaming controller
🕹️|joystick|game arcade
🎲|game die|dice luck
🧩|puzzle piece|puzzle
♟️|chess pawn|chess
🎨|artist palette|art paint
🎬|clapper board|movie film
🎤|microphone|sing karaoke
🎧|headphone|music listen
🎸|guitar|music rock
🎹|musical keyboard|piano music
🥁|drum|music
🎺|trumpet|music
🎻|violin|music
🎉|party popper|party celebrate tada
🎊|confetti ball|party celebrate
🎈|balloon|party birthday
🎁|wrapped gift|present birthday
🎄|christmas tree|christmas holiday
🎃|jack-o-lantern|halloween pumpkin
🎆|fireworks|celebrate new year
🎟️|admission tickets|ticket event`,
  travel: `🚗|automobile|car
🚕|taxi|cab
🚌|bus|transport
🚓|police car|police
🚑|ambulance|emergency
🚒|fire engine|fire truck
🏎️|racing car|race fast
🚲|bicycle|bike
🛴|kick scooter|scooter
🏍️|motorcycle|motorbike
🚂|locomotive|train
🚆|train|train
🚇|metro|subway
✈️|airplane|plane flight travel
🛫|airplane departure|takeoff
🛬|airplane arrival|landing
🚀|rocket|launch ship space
🛸|flying saucer|ufo alien
🚁|helicopter|helicopter
⛵|sailboat|boat sail
🚢|ship|boat cruise
⚓|anchor|ship
🗺️|world map|map travel
🧭|compass|direction
🏔️|snow-capped mountain|mountain
⛰️|mountain|mountain
🌋|volcano|volcano
🏕️|camping|camp tent
🏖️|beach with umbrella|beach vacation
🏝️|desert island|island vacation
🏠|house|home
🏡|house with garden|home
🏢|office building|office work
🏥|hospital|hospital
🏫|school|school
🏰|castle|castle
🗼|tokyo tower|tower
🗽|statue of liberty|new york
🌉|bridge at night|bridge
🌃|night with stars|city night
🌍|globe showing europe-africa|world earth
🌎|globe showing americas|world earth
🌏|globe showing asia-australia|world earth`,
  objects: `⌚|watch|time
📱|mobile phone|phone
💻|laptop|computer work
⌨️|keyboard|type
🖥️|desktop computer|computer
🖱️|computer mouse|mouse
💾|floppy disk|save
📷|camera|photo
🎥|movie camera|film video
📺|television|tv
📞|telephone receiver|phone call
🔋|battery|power
🔌|electric plug|plug
💡|light bulb|idea
🔦|flashlight|light
🕯️|candle|light
💸|money with wings|money spend
💰|money bag|money rich
💳|credit card|card pay
💎|gem stone|diamond
🔧|wrench|tool fix
🔨|hammer|tool build
🛠️|hammer and wrench|tools fix
⚙️|gear|settings cog
🧲|magnet|magnet
🧪|test tube|science test
🔬|microscope|science
🔭|telescope|space
💊|pill|medicine
🩹|adhesive bandage|bandage hurt
🧸|teddy bear|toy
🛒|shopping cart|shop
📦|package|box ship delivery
✉️|envelope|mail email
📩|envelope with arrow|mail inbox
📝|memo|note write
📎|paperclip|attach
📌|pushpin|pin
📍|round pushpin|location pin
✂️|scissors|cut
🗂️|card index dividers|files folders
📁|file folder|folder
📅|calendar|date
📈|chart increasing|growth up stonks
📉|chart decreasing|down
📊|bar chart|chart stats
📋|clipboard|clipboard
📚|books|books read study
📖|open book|read
🔒|locked|lock secure
🔑|key|key password
🗝️|old key|key
🔔|bell|notification
📣|megaphone|announce
⏰|alarm clock|alarm time
⏳|hourglass not done|wait time
🧾|receipt|receipt
🪄|magic wand|magic`,
  symbols: `❤️|red heart|love
🧡|orange heart|love
💛|yellow heart|love
💚|green heart|love
💙|blue heart|love
💜|purple heart|love
🖤|black heart|love
🤍|white heart|love
🤎|brown heart|love
💔|broken heart|sad heartbreak
❤️‍🔥|heart on fire|passion love
💕|two hearts|love
💖|sparkling heart|love
💯|hundred points|100 perfect
💢|anger symbol|angry
💥|collision|boom
💫|dizzy|star
💬|speech balloon|chat comment
💭|thought balloon|think
💤|zzz|sleep
✅|check mark button|done yes ok
☑️|check box with check|done
✔️|check mark|done yes
❌|cross mark|no wrong x
❎|cross mark button|no
➕|plus|add
➖|minus|subtract
❓|red question mark|question
❗|red exclamation mark|important
‼️|double exclamation mark|important
⚠️|warning|warning caution
🚫|prohibited|no forbidden
⛔|no entry|stop
♻️|recycling symbol|recycle
🔴|red circle|red
🟠|orange circle|orange
🟡|yellow circle|yellow
🟢|green circle|green
🔵|blue circle|blue
🟣|purple circle|purple
⚫|black circle|black
⚪|white circle|white
🔺|red triangle pointed up|up
🔻|red triangle pointed down|down
▶️|play button|play
⏸️|pause button|pause
⏹️|stop button|stop
🔁|repeat button|repeat loop
🔀|shuffle tracks button|shuffle
🆕|new button|new
🆗|ok button|ok
🆒|cool button|cool
🔝|top arrow|top
💲|heavy dollar sign|dollar money
©️|copyright|copyright
™️|trade mark|trademark`,
  flags: `🏁|chequered flag|finish race
🚩|triangular flag|flag red
🏳️|white flag|surrender
🏴|black flag|flag
🏳️‍🌈|rainbow flag|pride lgbt
🏳️‍⚧️|transgender flag|trans pride
🏴‍☠️|pirate flag|pirate
🇺🇳|flag united nations|un
🇪🇺|flag european union|eu europe
🇫🇷|flag france|french
🇩🇪|flag germany|german
🇪🇸|flag spain|spanish
🇮🇹|flag italy|italian
🇵🇹|flag portugal|portuguese
🇬🇧|flag united kingdom|uk british
🇮🇪|flag ireland|irish
🇧🇪|flag belgium|belgian
🇨🇭|flag switzerland|swiss
🇳🇱|flag netherlands|dutch
🇸🇪|flag sweden|swedish
🇳🇴|flag norway|norwegian
🇩🇰|flag denmark|danish
🇫🇮|flag finland|finnish
🇵🇱|flag poland|polish
🇺🇦|flag ukraine|ukrainian
🇬🇷|flag greece|greek
🇹🇷|flag turkey|turkish
🇺🇸|flag united states|usa american
🇨🇦|flag canada|canadian
🇲🇽|flag mexico|mexican
🇧🇷|flag brazil|brazilian
🇦🇷|flag argentina|argentinian
🇨🇱|flag chile|chilean
🇯🇵|flag japan|japanese
🇰🇷|flag south korea|korean
🇨🇳|flag china|chinese
🇮🇳|flag india|indian
🇦🇺|flag australia|australian
🇳🇿|flag new zealand|kiwi
🇿🇦|flag south africa|south african
🇳🇬|flag nigeria|nigerian
🇪🇬|flag egypt|egyptian
🇲🇦|flag morocco|moroccan
🇸🇳|flag senegal|senegalese`,
};

type CategoryId = keyof typeof DATA | "recent";
type Emoji = { emoji: string; name: string; words: string };

const CATEGORIES: { id: CategoryId; label: string; icon: React.ReactNode }[] = [
  { id: "recent", label: "Recent", icon: <Clock size={16} /> },
  { id: "people", label: "Smileys & people", icon: <Smile size={16} /> },
  { id: "nature", label: "Animals & nature", icon: <Paw size={16} /> },
  { id: "food", label: "Food & drink", icon: <Pizza size={16} /> },
  { id: "activities", label: "Activities", icon: <Ball size={16} /> },
  { id: "travel", label: "Travel & places", icon: <Plane size={16} /> },
  { id: "objects", label: "Objects", icon: <Lightbulb size={16} /> },
  { id: "symbols", label: "Symbols", icon: <Heart size={16} /> },
  { id: "flags", label: "Flags", icon: <Flag size={16} /> },
];

const EMOJIS = Object.fromEntries(
  Object.entries(DATA).map(([id, lines]) => {
    const seen = new Set<string>();
    const list = lines.split("\n").flatMap((line) => {
      const [emoji, name, words = ""] = line.split("|");
      if (seen.has(emoji)) return [];
      seen.add(emoji);
      return [{ emoji, name, words: `${name} ${words}`.toLowerCase() }];
    });
    return [id, list];
  }),
) as Record<keyof typeof DATA, Emoji[]>;
const ALL = Object.values(EMOJIS).flat();
const BY_EMOJI = new Map(ALL.map((entry) => [entry.emoji, entry]));

/** The name of an emoji the picker knows, to read it out: "thumbs up". */
export function emojiName(emoji: string) {
  return BY_EMOJI.get(emoji)?.name;
}

// The emojis picked last, shared by every picker on the page and kept between visits.
const RECENT_KEY = "consort:emoji-recent";
const RECENT_MAX = 16;
const NONE: string[] = [];
let recent: string[] | null = null;
const listeners = new Set<() => void>();
function readRecent() {
  if (recent) return recent;
  try {
    const stored = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
    recent = Array.isArray(stored) ? stored.filter((item) => BY_EMOJI.has(item)) : [];
  } catch {
    recent = [];
  }
  return recent;
}
function pushRecent(emoji: string) {
  recent = [emoji, ...readRecent().filter((item) => item !== emoji)].slice(0, RECENT_MAX);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(recent));
  } catch {
    // Storage full or blocked: recent emojis last for the visit.
  }
  listeners.forEach((listener) => listener());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The emoji cell under or next to `from`, on screen: arrows follow the grid as it is drawn. */
function neighbour(cells: HTMLElement[], from: HTMLElement, key: string) {
  const index = cells.indexOf(from);
  if (key === "ArrowLeft") return cells[index - 1];
  if (key === "ArrowRight") return cells[index + 1];
  if (key === "Home") return cells[0];
  if (key === "End") return cells[cells.length - 1];
  const box = from.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const down = key === "ArrowDown";
  // The nearest row beyond this one, then the cell in it closest across.
  let row: number | null = null;
  for (const cell of cells) {
    const top = cell.getBoundingClientRect().top;
    if (down ? top > box.top + 2 : top < box.top - 2) {
      if (row === null || (down ? top < row : top > row)) row = top;
    }
  }
  if (row === null) return undefined;
  let best: HTMLElement | undefined;
  let distance = Infinity;
  for (const cell of cells) {
    const rect = cell.getBoundingClientRect();
    if (Math.abs(rect.top - row) > 2) continue;
    const gap = Math.abs(rect.left + rect.width / 2 - x);
    if (gap < distance) [best, distance] = [cell, gap];
  }
  return best;
}

export interface EmojiPickerProps extends Omit<React.ComponentProps<"div">, "onSelect"> {
  /** Called with the emoji picked, by a click, a tap or Enter. */
  onSelect: (emoji: string) => void;
}

/**
 * A grid of emojis to pick from: a search field first, a row of categories that follows the
 * scroll and jumps to one, and the emojis picked last on top. The emoji under the pointer or the
 * focus shows large at the bottom, with its name.
 *
 * Keyboard: type to search, ↓ to go into the grid, the arrows to move in it as it is drawn,
 * Enter to pick. Recent emojis are kept in `localStorage`, shared by every picker of the site.
 *
 * It draws its own raised surface: in a `PopoverContent`, give that `w-auto p-0`.
 */
export function EmojiPicker({ onSelect, className, ...props }: EmojiPickerProps) {
  const [query, setQuery] = React.useState("");
  // The category scrolled to; until a scroll, the first one shown.
  const [scrolled, setActive] = React.useState<CategoryId | null>(null);
  const [shown, setShown] = React.useState<Emoji | null>(null);
  const [focused, setFocused] = React.useState<string | null>(null);
  const scroller = React.useRef<HTMLDivElement>(null);
  const gridId = React.useId();
  const recentEmojis = React.useSyncExternalStore(subscribe, readRecent, () => NONE);

  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const results = terms.length
    ? ALL.filter((entry) => terms.every((term) => entry.words.includes(term)))
    : null;

  const sections = results
    ? [{ id: "results" as const, label: "Results", emojis: results }]
    : CATEGORIES.flatMap(({ id, label }) => {
        const emojis =
          id === "recent" ? recentEmojis.flatMap((emoji) => BY_EMOJI.get(emoji) ?? []) : EMOJIS[id];
        return emojis.length ? [{ id, label, emojis }] : [];
      });
  const active = scrolled ?? sections[0]?.id;
  // The one cell the Tab key reaches: the last one focused, or the first.
  const all = sections.flatMap((section) => section.emojis.map((entry) => entry.emoji));
  const tabStop = focused && all.includes(focused) ? focused : all[0];

  const cells = () =>
    Array.from(scroller.current?.querySelectorAll<HTMLElement>("[data-emoji]") ?? []);

  const pick = (emoji: string) => {
    pushRecent(emoji);
    onSelect(emoji);
  };

  const jump = (id: CategoryId) => {
    const section = scroller.current?.querySelector<HTMLElement>(`[data-section="${id}"]`);
    if (!section || !scroller.current) return;
    scroller.current.scrollTo({ top: section.offsetTop });
    setActive(id);
  };

  // The category marked is the one whose title last went past the top, or the last one once
  // the grid can't scroll further.
  const onScroll = () => {
    const node = scroller.current;
    if (!node || results) return;
    if (node.scrollTop + node.clientHeight >= node.scrollHeight - 2) {
      return setActive(sections[sections.length - 1]?.id as CategoryId);
    }
    let current: CategoryId = sections[0]?.id as CategoryId;
    for (const section of node.querySelectorAll<HTMLElement>("[data-section]")) {
      if (section.offsetTop <= node.scrollTop + 8) current = section.dataset.section as CategoryId;
    }
    setActive(current);
  };

  return (
    <div
      data-slot="emoji-picker"
      className={cn(
        "flex w-[19.5rem] max-w-full flex-col gap-2 rounded-consort-lg bg-consort-bg-raised p-3 text-sm text-consort-fg",
        className,
      )}
      {...props}
    >
      <Input
        size="sm"
        type="search"
        iconStart={<Search />}
        placeholder="Search emoji"
        aria-label="Search emoji"
        aria-controls={gridId}
        value={query}
        onValueChange={(value) => {
          setQuery(value);
          scroller.current?.scrollTo({ top: 0 });
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            cells()[0]?.focus();
          }
          if (event.key === "Enter" && results?.[0]) {
            event.preventDefault();
            pick(results[0].emoji);
          }
        }}
      />

      {!results && (
        <div role="toolbar" aria-label="Categories" className="flex justify-between">
          {CATEGORIES.filter(({ id }) => id !== "recent" || recentEmojis.length).map(
            ({ id, label, icon }) => (
              <Tooltip key={id} label={label}>
                <button
                  type="button"
                  aria-label={label}
                  aria-current={active === id}
                  onClick={() => jump(id)}
                  // Drawn by hand: a tab of the grid, marked while its emojis are in view.
                  className={cn(
                    "relative isolate grid size-7 cursor-consort-pointer place-items-center overflow-hidden rounded-consort-sm",
                    "text-consort-fg-subtle transition-colors duration-150 ease-consort-out hover:text-consort-fg",
                    "outline-2 outline-transparent focus-visible:outline-consort-ring",
                    "aria-current:bg-consort-fg/8 aria-current:text-consort-fg",
                  )}
                >
                  <PixelGlow strength={0.11} />
                  {icon}
                </button>
              </Tooltip>
            ),
          )}
        </div>
      )}

      {/* One glow for the whole grid, under the emojis: a canvas behind each would be hundreds. */}
      <div className="relative isolate -mx-1 overflow-hidden rounded-consort-md">
        <PixelGlow strength={0.11} />
        <div
          ref={scroller}
          id={gridId}
          onScroll={onScroll}
          className="relative h-64 overflow-y-auto overscroll-contain px-1 pb-1"
        >
          {sections.length === 0 && (
            <p className="grid h-full place-items-center text-sm text-consort-fg-muted">
              No emoji found
            </p>
          )}
          {sections.map((section) => (
            <div key={section.id} data-section={section.id} role="group" aria-label={section.label}>
              <div className="sticky top-0 z-10 bg-consort-bg-raised px-1 pt-1 pb-1 text-xs font-medium text-consort-fg-muted">
                {section.label}
              </div>
              <div className="grid grid-cols-8">
                {section.emojis.map((entry) => (
                  <button
                    key={entry.emoji}
                    type="button"
                    data-emoji={entry.emoji}
                    aria-label={entry.name}
                    tabIndex={entry.emoji === tabStop ? 0 : -1}
                    onClick={() => pick(entry.emoji)}
                    onPointerEnter={() => setShown(entry)}
                    onFocus={() => {
                      setShown(entry);
                      setFocused(entry.emoji);
                    }}
                    onKeyDown={(event) => {
                      const next = neighbour(cells(), event.currentTarget, event.key);
                      if (
                        ![
                          "ArrowLeft",
                          "ArrowRight",
                          "ArrowUp",
                          "ArrowDown",
                          "Home",
                          "End",
                        ].includes(event.key)
                      )
                        return;
                      event.preventDefault();
                      if (next) next.focus();
                      else if (event.key === "ArrowUp") {
                        // Above the first row, back to the search.
                        scroller.current?.parentElement?.parentElement
                          ?.querySelector<HTMLInputElement>("input")
                          ?.focus();
                      }
                    }}
                    // Drawn by hand: a cell of the grid, 36 px for a finger, the emoji its only content.
                    className={cn(
                      "grid aspect-square cursor-consort-pointer place-items-center rounded-consort-md text-[1.375rem] leading-none",
                      "transition-[background-color,scale] duration-150 ease-consort-out",
                      "hover:bg-consort-fg/6 focus-visible:bg-consort-fg/6 active:scale-90 motion-reduce:active:scale-100",
                      "outline-2 -outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
                    )}
                  >
                    <span aria-hidden>{entry.emoji}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div
        aria-hidden
        className="-mx-3 -mb-3 flex h-12 items-center gap-2.5 px-3.5 shadow-[inset_0_1px_0_var(--consort-border)]"
      >
        {shown ? (
          <>
            <span className="text-2xl leading-none">{shown.emoji}</span>
            <span className="truncate text-sm text-consort-fg-muted first-letter:uppercase">
              {shown.name}
            </span>
          </>
        ) : (
          <span className="text-sm text-consort-fg-subtle">Pick an emoji</span>
        )}
      </div>
    </div>
  );
}
