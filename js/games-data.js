{
/* The Torch · puzzles for the "Fun & games" section (games.js reads this).
   Each issue gets its own entry under sets, keyed by the issue id from js/issues.js.
   "current" names the set the site shows. To add an issue's puzzles:
     1. copy the "sample" block, rename it to the issue id (e.g. "issue-1"),
     2. crossword.grid: one string per row, letters for white squares, "#" for black squares;
        across/down: { answer, clue } in any order (numbers are worked out from the grid),
     3. sudoku: 81 digits row by row, 0 = empty, plus the full solution,
     4. word.answers: five-letter words (they must be in the allowed list or are added to it),
     5. set current to the new id and sample to false.
   Run docs/check-games.mjs (node) to confirm the grids, clues and sudoku are valid. */
window.TORCH_GAMES = {
 current: "sample",
 sets: {
  sample: {
   sample: true,
   label: "Sample puzzles",
   note: "These are sample puzzles. The real ones arrive with each issue.",
   crossword: {
    title: "Steppe and school",
    grid: [
     "#E##NOTES",
     "PAGE##E#C",
     "#G####A#H",
     "#L#YAK##O",
     "GER##H##O",
     "O###CAMEL",
     "B#P##N#X#",
     "ICE####A#",
     "##NAADAM#"
    ],
    across: [
     { answer: "NOTES",  clue: "What a reporter scribbles during an interview" },
     { answer: "PAGE",   clue: "One side of a sheet in the paper" },
     { answer: "YAK",    clue: "Shaggy cattle of the Mongolian highlands" },
     { answer: "GER",    clue: "Round felt home on the steppe" },
     { answer: "CAMEL",  clue: "Two-humped Bactrian animal of the desert" },
     { answer: "ICE",    clue: "What the Tuul River turns into by January" },
     { answer: "NAADAM", clue: "July festival of wrestling, archery and horse racing" }
    ],
    down: [
     { answer: "EAGLE",  clue: "Bird trained by Kazakh hunters in Bayan-Ölgii" },
     { answer: "TEA",    clue: "Suutei tsai is salty milk ___" },
     { answer: "SCHOOL", clue: "Where The Torch is written and drawn" },
     { answer: "KHAN",   clue: "Title held by Chinggis" },
     { answer: "GOBI",   clue: "Desert of southern Mongolia" },
     { answer: "PEN",    clue: "A writer's tool, or a farm enclosure" },
     { answer: "EXAM",   clue: "Test at the end of term" }
    ]
   },
   sudoku: {
    title: "Medium",
    puzzle:   "807059040490800605300460900900000060020000030030000002006071008209005014070940506",
    solution: "867159243491823675352467981915382467724516839638794152546271398289635714173948526"
   },
   word: {
    title: "Torch word",
    start: "2026-12-01",
    answers: "TORCH PRESS STORY PAPER WRITE QUOTE PRINT CLASS HORSE CAMEL EAGLE ESSAY CHALK BOARD LUNCH MUSIC SPORT FROST NORTH ISSUE PHOTO COMIC DRAFT PROOF TITLE STUDY FLAME LIGHT GRADE NOVEL SKATE PIANO BRAVE"
   }
  }
 },
 /* five-letter words accepted as guesses in Torch word */
 allowed: `
abbey about above abuse actor acute adapt admit adopt adult after again agent agree ahead alarm
album alert alike alive allow alone along alter among angel anger angle angry ankle apart apple
apply apron arena argue arise array arrow ashes aside asset atlas attic audio audit avoid award
aware awful bacon badge badly bagel baker banjo basic basin basis batch baton beach beads beans
beard bears beast beefy begin being belly below bench beret berry bingo birth bison black blade
blame blank blast blaze bleed blend bless blind blink bliss block blood bloom blues blush board
boast bonus books boost booth boots bored bossy bound bowls boxer brain brake brand brass brave
bravo bread break breed brick bride brief bring brisk broad broke brook broom brown brush budge
buggy build built bulky bumpy bunch burnt burst buyer cabin cable cacao cadet camel camps canal
candy canoe cards cared cargo carol carry carve cases catch cause cedar chain chair chalk champ
chant charm chart chase cheap cheat check cheek cheer chess chest chick chief child chili chill
chimp china chips chirp choir choke chord chose chunk cider cigar cinch civic civil claim clamp
clash clasp class claws clean clear clerk click cliff climb clock close cloth cloud clown clubs
coach coast cocoa coins color comet comic comma condo cones cooks coral corny couch cough could
count court cover crabs crack craft cramp crane crash crate crawl crazy creak cream creek crept
crime crisp croak crook cross crowd crown crude crumb crust cubes cubic curly curve cycle daily
dairy daisy dance dated dates deals dealt death debut decay decks decor deeds delay delta demon
denim dense depot depth desks diary diner dingy dirty disco disks ditch ditto diver dizzy docks
dodge doing dolls dolly donor donut doors doubt dough dozed dozen draft drain drama drank drape
drawn dread dream dress dried drift drill drink drive drove drums ducks dunes dusty duvet dwarf
eager eagle early earns earth easel eaten eaves edges eight elbow elder elect elite elves ember
emoji empty enemy enjoy enter entry epics equal error essay evade event every exact exams exile
exist extra fable facts fades faint fairs fairy faith falls false fancy farms fatal fault favor
feast feats feeds feels fence ferns ferry fetch fever fiber fibre field fifth fifty fight fills
films final finch fines fired fires first fishy flags flaky flame flaps flare flash flask fleet
flesh flies flips float flock flood floor flora flour flown fluff fluid flute foamy focus foggy
folks fonts foods force forge forks forth forts forty forum found foxes frail frame freak freed
fresh fried fries frogs front frost frown froze fruit fully fumes funny fuzzy games gates gauge
gecko geese genre ghost giant gifts gills girls given glass glaze gleam glide globe gloom glory
glove glows gnome goals goats going golds golfs goose gourd gowns grabs grace grade grain grand
grant grape graph grasp grass grave gravy great greed green greet grids grief grill grind grips
groan groom group grove grown guard guess guest guide guilt gusty habit hairy halls hands happy
hardy harps harsh haste hasty hatch hates haven hazel heads heaps hears heart heavy hedge heels
hello hence herbs herds heron hikes hills hilly hints hippo hitch hobby hoist holds holes homes
honey honor hooks hopes horns horse hosts hotel hound hours house hover human humor hurry hutch
icing icons ideal idols igloo image imply inbox index inked inner input ionic irons issue itchy
ivory jacks jails jeans jeeps jelly jerky jewel jiffy joins joint joker jokes jolly joust judge
juice jumbo jumps jumpy kayak kebab keeps kicks kinds kings kites kitty knack knees knelt knife
knobs knock knots known koala label labor lakes lamps lands lanes large laser lasso latch later
laugh lawns layer leads leafy leaks leans leaps learn lease least leave legal lemon level lever
light likes lilac limbs limit lined linen lines lions lists lived liver loads loafs loans local
locks lodge logic loops loose lords lorry loser lover lower loyal lucky lumpy lunar lunch lying
lyric magic mains major maker malls manes mango manor maple march marks marsh masks match mates
maybe mayor meals meant meats medal media meets melon melts menus mercy merit merry messy metal
meter midst might mills minds mines minor mints minus miser misty mitts mixed moans moats model
modes moist moles money month moody moons moose moped moral moths motor motto mound mount mouse
mouth moved movie mower muddy mulch mummy music myths nails naive names nasty naval necks needs
nerve nests never newly nicer niece night ninja ninth noble nodes noise north notch noted notes
nouns novel nudge nurse nutty nylon oasis oaths occur ocean oddly offer often oiled oinks olden
olive onion opens opera optic orbit order organ oscar other otter ought ounce outdo outer ovals
ovens owner oxide ozone packs pages pails pains paint pairs palms panel panic pansy pants paper
parks parts party pasta paste pasty patch paths pause paved pawns peace peach peaks pearl pears
pecan pedal peeks penny perch pests petal phase phone photo piano piece piggy pills pilot pinch
pines pinky pints pipes pitch pizza place plain plane plans plant plate plays plaza plead plots
plows pluck plumb plume plump plums poems poets point polar polka ponds pools poppy porch porks
posts pouch pound pouty power prawn press price pride prime print prior prism prize probe proof
props proud prove prowl prune pulse pumps punch pupil puppy purse quack quail quake queen query
quest quick quiet quilt quite quota quote radar radio rafts rails rainy raise raked rally ramps
ranch range rapid rated ratio raven razor reach react reads ready realm rebel reeds reefs refer
reins relax relay reply rhino rhyme rider rides ridge rifle right rigid rings rinks rinse ripen
rises risky rival river roads roast robes robin robot rocks rocky roles rolls roofs rooms roots
ropes roses rough round route rowdy royal rugby ruler rules rural rusty sails salad salsa salty
sandy sauce scale scarf scene scent scold scone scoop scope score scout scrap scuba seals seats
seeds sense serve setup seven shade shady shake shall shame shape share shark sharp sheds sheep
sheet shelf shell shift shine shiny shirt shock shoes shook shops shore short shout shown shrub
sides sight signs silks silky silly since sings sinks sites sixty skate skies skill skips skirt
skull slabs slate sleds sleek sleep slept slice slide slime slope slush smart smell smile smock
smoke snack snail snake sneak snore snout snowy soaps socks soggy solar solid solve songs sorry
sound soups south space spade spare spark speak spear speed spell spend spent spice spicy spied
spike spill spine spins spite split spoil spoke spoon sport spots spray sprig spurs squad stack
staff stage stain stair stake stalk stamp stand stare start state steak steam steel steep steer
steps stern stick stiff still sting stink stirs stock stomp stone stony stood stool store stork
storm story stove strap straw stray strip stuck study stuff stump style sugar suite suits sulky
sunny sunup super surge swamp swans swear sweat sweep sweet swift swing swirl sword syrup table
tacos tails taken tales talks tanks tapes tarts tasks taste teach teams tears tease teeth tempo
tenth tents terms tests texts thank thaws theme there thick thief thing think third thorn those
three threw throw thumb tiger tight tiles tilts timer tired title toads toast today toddy token
tools tooth topic torch total touch tough tours towel tower toxic trace track trade trail train
trait trays treat trees trend trial tribe trick tried trims trips troop trout truck truly trunk
trust truth tubas tubes tulip tummy tunes turns tusks tutor twice twigs twins twist types udder
ulcer uncle under union unite unity until unzip upper upset urban usage usher usual valid value
vapor vases vault veils vents venue verbs verse video vigor vines vinyl viral virus visit visor
vital vivid vocal voice voter vowel wages wagon waist waits walks walls wands wants warns waste
watch water watts waves wears weary weave wedge weeks weigh weird wells whale wheat wheel where
which while whirl white whole whose wicks widen wider width wings wiped wipes wires witch woman
women words works world worms worry worse worst worth would wound woven wraps wrist write wrong
wrote yacht yards yarns yearn years yeast yells yolks young youth yummy zebra zesty zones
`
};
}
