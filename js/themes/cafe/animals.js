// Kip the chef, then the regulars in the order they first visit.
// To add someone: draw them in art/species.js, then add a line at the end here.
// Every fact is about the real animal. The comment above it is where it was checked.
const animal = (kind, name, fact, likes, topping) => {
  const [flavour, food] = likes.split(' ');
  return { kind, name, fact, order: { kind: food, flavour, topping } };
};

export const ANIMALS = [
  // https://savethekoala.com/blog-post/did-you-know/
  animal('koala', 'Kip', 'Koalas can sleep for 20 hours a day.', 'vanilla cupcake', 'a star'),
  // https://en.wikipedia.org/wiki/Grizzly_bear (48 km/h measured at Yellowstone); https://www.nps.gov/yell/learn/yellowstone-grizzly-bear-facts.htm
  animal('bear', 'Bruno', 'A brown bear can run faster than any person.', 'strawberry cupcake', 'a strawberry'),
  // https://www.nature.com/articles/35102669; https://www.nature.com/articles/35104036
  animal('lamb', 'Clover', 'Sheep can remember 50 sheep faces for two years.', 'vanilla cupcake', 'a strawberry'),
  // https://www.burkemuseum.org/collections-and-research/biology/herpetology/all-about-amphibians/all-about-frogs
  animal('frog', 'Moss', 'Frogs drink through their skin.', 'lime jelly', 'a mint leaf'),
  // https://www.amnh.org/explore/news-blogs/axolotl-unique-amphibian
  animal('axolotl', 'Pickle', 'An axolotl can grow back a lost leg.', 'raspberry doughnut', 'sprinkles'),
  // https://www.roswell-nm.gov/1447/Red-Fox; https://amsfoundation.ngo/knowledge/red-fox/senses/
  animal('fox', 'Rusty', 'Foxes have whiskers on their legs, too.', 'peach tart', 'a cherry'),
  // https://www.ducks.org/conservation/waterfowl-research-science/understanding-waterfowl-waterfowl-feathers
  animal('duck', 'Waddles', 'A duck spreads oil on its feathers to keep them waterproof.', 'lemon cake', 'a daisy'),
  // https://nextgen.rspca.org.uk/kindness-hub/looking-after-rabbits
  animal('rabbit', 'Biscuit', 'A happy rabbit leaps and twists. It’s called a binky.', 'strawberry biscuit', 'a heart'),
  // https://collections.museumsvictoria.com.au/species/8192
  animal('penguin', 'Pebble', 'Little penguins are the smallest penguins in the world.', 'blueberry sundae', 'blueberries'),
  // https://www.rspca.org.uk/adviceandwelfare/farm/pigs; https://www.livescience.com/32118-do-pigs-sweat.html
  animal('pig', 'Truffle', 'Pigs roll in mud to keep cool.', 'caramel pancakes', 'a strawberry'),
  // https://pmc.ncbi.nlm.nih.gov/articles/PMC2063449/; https://www.science.org/content/article/no-candy-kitty
  animal('cat', 'Marmalade', 'Cats can’t taste sweet things.', 'vanilla milkshake', 'a daisy'),
  // https://www.nhm.ac.uk/discover/octopuses-keep-surprising-us-here-are-eight-examples-how.html
  animal('octopus', 'Squiggle', 'An octopus has three hearts.', 'grape jelly', 'a heart'),
  // https://www.audubon.org/magazine/13-fun-facts-about-owls (270 degrees)
  animal('owl', 'Juniper', 'Some owls can turn their heads three quarters of the way round.', 'blueberry tart', 'a star'),
  // https://www.smithsonianmag.com/smart-news/how-an-elephants-wrinkles-reveal-whether-it-is-right-or-left-trunked-180985247/
  animal('elephant', 'Peanut', 'There are no bones in an elephant’s trunk.', 'mango sundae', 'a cherry'),
  // https://www.britannica.com/animal/How-does-a-cows-four-compartment-stomach-help-it-digest-grass-and-other-tough-plants
  animal('cow', 'Buttercup', 'A cow has one stomach with four parts.', 'strawberry milkshake', 'sprinkles'),
  // https://animals.sandiegozoo.org/animals/echidna
  animal('echidna', 'Banksia', 'A baby echidna is called a puggle.', 'caramel biscuit', 'a daisy'),
  // https://content.ces.ncsu.edu/honey-bee-dance-language
  animal('bee', 'Clementine', 'Honey bees dance to show where the flowers are.', 'lemon pancakes', 'a daisy'),
  // https://nationalzoo.si.edu/animals/giant-panda (10 to 16 hours)
  animal('panda', 'Mochi', 'Pandas spend at least 10 hours a day finding food and eating.', 'lime cake', 'a mint leaf'),
  // https://www.waikikiaquarium.org/wp-content/uploads/2021/06/01_NOAA-Honu-Activity-Pack.pdf (up to 5 hours)
  animal('turtle', 'Sandy', 'A resting green turtle can hold its breath for hours.', 'mango jelly', 'a star'),
  // https://australian.museum/learn/animals/mammals/platypus/; https://pmc.ncbi.nlm.nih.gov/articles/PMC6479513/
  animal('platypus', 'Puddle', 'A platypus finds its food with its eyes shut.', 'blueberry pancakes', 'blueberries'),
  // https://tsavotrust.org/how-far-can-a-lions-roar-be-heard/ (in good conditions)
  animal('lion', 'Goldie', 'You can hear a lion roar from 8 kilometres away.', 'caramel cake', 'a cherry'),
  // https://www.britannica.com/animal/decapod
  animal('crab', 'Nipper', 'A crab has ten legs if you count its claws.', 'raspberry tart', 'a star'),
  // https://animals.sandiegozoo.org/animals/giraffe
  animal('giraffe', 'Maple', 'A giraffe has seven neck bones, the same as you.', 'mango milkshake', 'a cherry'),
  // https://www.cam.ac.uk/research/news/mice-sing-like-jet-engines-to-find-a-mate
  animal('mouse', 'Crumb', 'Mice sing to each other, too high for us to hear.', 'lemon biscuit', 'a strawberry'),
  // https://nhm.org/stories/microscopic-look-snail-jaws
  animal('snail', 'Doodle', 'Snails have thousands of tiny teeth.', 'peach cupcake', 'a daisy'),
  // https://www.adfg.alaska.gov/index.cfm?adfg=walrus.printerfriendly
  animal('walrus', 'Barnaby', 'A walrus uses its tusks to pull itself onto the ice.', 'vanilla sundae', 'blueberries'),
  // https://dnr.maryland.gov/wildlife/Pages/hunt_trap/wtdeerfacts.aspx; https://www.britannica.com/science/Why-Do-Deer-Shed-Their-Antlers
  animal('deer', 'Fern', 'Most male deer grow new antlers every year.', 'lime tart', 'a mint leaf'),
  // https://home.nps.gov/subjects/bats/how-bats-fly.htm
  animal('bat', 'Figgy', 'Bats are the only mammals that can really fly.', 'grape cupcake', 'a cherry'),
];
export const CHEF = ANIMALS[0];
export const CUSTOMERS = ANIMALS.slice(1);
