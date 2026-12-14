let latestReason=null,memory={},epoch=0,working=false
const thread=$('thread'),composer=$('composer'),ask=$('ask')
function bubble(txt,me=false){
 const b=document.createElement('div');b.className=me?'bubble mine':'bubble';b.textContent=txt;thread.append(b);thread.scrollTop=thread.scrollHeight;return b
}
function busy(on){
 working=on;$('send').disabled=on
 $('send').textContent=on?'…':'Send ↑'
 for(const b of $('suggestions').children)b.disabled=on
}
function chips(list){
 $('suggestions').replaceChildren()
 for(let text of list){
 const b=document.createElement('button');b.textContent=text;b.type='button'
 b.onclick=()=>{ask.value=text;composer.requestSubmit()};$('suggestions').append(b)
 }
}
function context(){
 $('context').textContent=trip.airport+' · Gate '+trip.gate+' · '+trip.minutes+' min to boarding · $'+Math.min(+$('cap').value||20,memory.limit??Infinity)+' max'+(memory.diet?' · '+memory.diet:'')+(filter?' · '+displayName(filter):'')
}
function clearChat(){
 epoch++;latestReason=null;memory={};busy(false);thread.replaceChildren();ask.value='';context()
 bubble('What sounds good before your flight? I can find a meal, then narrow it down with you.')
 if(remote())chips(['Fastest meal','Show drinks','Cheapest meal']);else chips(['A spicy vegan dinner','Something handheld','Fastest breakfast'])
}
$('clearChat').onclick=clearChat
composer.onsubmit=async e=>{
 e.preventDefault()
 let message=ask.value.trim(),version=epoch
 if(working||!message)return
 ask.value='';bubble(message,true)
 if(remote()){busy(true);try{await remoteChat(message,version)}finally{if(version===epoch)busy(false)}return}
}
const additions={
 1:['Urth Caffe & Bar|cafe','Einstein Bros. Bagels|bagel','Chick-fil-A|chicken','Kogi BBQ|taco','Marathon Burger|burger','Panda Express|rice','Reilly’s Irish Pub|pub'],
 2:['Barney’s Beanery|pub','Pick Up Stix|rice','BUILT|burger','Slapfish|fish','Sealegs|pub'],
 3:['Homeboy Cafe|bagel','Jamba|juice','NATIVE|pub','Fat Sal’s|sub','Double Smash|burger','Pizza Please|pizza','Starbucks|cafe'],
 4:[],
 6:['Starbucks Evenings|cafe','The Marketplace by Wolfgang Puck|pizza','California Pizza Kitchen|pizza','Earthbar|juice','Wahoo’s Fish Taco|fish'],
 7:['Ashland Hill|pub','B Grill by BOA Steakhouse|burger','Rolling Stone, LAX|pub','BLD|bagel','Coffee Bean & Tea Leaf|cafe','LA Life Quick Market|market','Loteria!|taco'],
 8:['Carl’s Jr.|burger','Stella Bar|pub'],
 B:['Santa Monica Brewing Co.|pub','Chaya Brasserie|fish','Pret A Manger|sub','Panda Express|rice','Kentucky Fried Chicken|chicken','800 Degrees Pizza|pizza','Beecher’s Homemade Cheese|sub','Ink.Sack|sub','Starbucks|cafe','Vanilla Bake Shop|bakery','Starbucks Evenings|cafe','PF Chang’s|rice'],
 W:['NAVARRE|pub','Chicken Guy|chicken','Santouka Ramen|ramen']
}
const directoryRefs={3:81,4:4881,7:151,8:151,B:1419,W:1419}
for(const [t,list] of Object.entries(additions)){
 if(directoryRefs[t])lax.urls[t]='https://www.flylax.com/media/'+directoryRefs[t]
 const path=aisles[t]
 list.forEach((entry,i)=>{
  const f=(i+1)/(list.length+1)*(path.length-1),k=Math.floor(f)
  const [x,y]=path[k].map((v,j)=>Math.round(v+(f-k)*(path[k+1][j]-v)))
  lax.shops[t].push([entry.split('|')[0],x+(i%2?9:-9),y])
 })
}
const brandLinks={"dunkin": "https://www.dunkindonuts.com/en/menu", "jamba": "https://www.jamba.com/menu", "p.f. chang": "https://www.pfchangs.com/menu", "chili's": "https://www.chilis.com/menu", "buffalo wild wings": "https://www.buffalowildwings.com/menu/", "pei wei": "https://www.peiwei.com/menu/", "evergreens": "https://evergreens.com/menu/", "floret": "https://cafeflora.com/restaurant/floret/", "beecher": "https://beechershandmadecheese.com/cafes/", "lil woody": "https://www.lilwoodys.com/menu", "caffe vita": "https://www.caffevita.com/pages/locations", "naya": "https://www.eatnaya.com/menu", "chopt": "https://www.choptsalad.com/menu", "farmer": "https://www.farmersfridge.com/menu/", "dos toros": "https://www.dostoros.com/menu", "halal guys": "https://thehalalguys.com/menu/", "nom wah": "https://nomwah.com/chinatown/", "jacob's pickles": "https://www.jacobspickles.com/menus/", "fuku": "https://eatfuku.com/menu/", "golden krust": "https://www.goldenkrust.com/menu", "starbucks": "https://www.starbucks.com/menu", "mcdonald": "https://www.mcdonalds.com/us/en-us/full-menu.html"}
const remote=(a=trip.airport)=>a==='LAX'||a==='SEA'||a==='JFK'
const gateRange=(p,a,b)=>Array.from({length:b-a+1},(_,i)=>p+(a+i))
const gateSets={
 SEA:{A:gateRange('A',1,14),B:gateRange('B',1,15),C:[...gateRange('C',1,10),...Array.from('ABCDEF',c=>'C10'+c),...gateRange('C',11,20)],D:gateRange('D',1,26),N:gateRange('N',1,20),S:gateRange('S',1,16)},
 JFK:{1:gateRange('',1,11),4:[...gateRange('A',1,21),...gateRange('B',20,55)],5:gateRange('',501,530),6:gateRange('',601,610),8:[...gateRange('',1,16),...gateRange('',31,47)]}
}
const cafeList='Iced latte|Hot latte|Cold brew|Americano|Cappuccino|Mocha|Espresso|Iced matcha latte|Chai latte|Iced tea|Hot chocolate|Drip coffee'
const recipe=[
 [/floret/,'Avocado toast|Veggie burger|Tofu scramble|Kale salad|Vegetarian breakfast burrito|Quinoa bowl|Fruit cup|Iced latte|Drip coffee|Orange juice'],
 [/bad egg|skillet/,'Breakfast burrito|Egg and cheese bagel|Scrambled eggs|Avocado toast|Breakfast potatoes|Pancakes|Orange juice|Coffee'],
 [/field trip/,'Chicken rice bowl|Salmon rice bowl|Spicy tofu rice bowl|Shrimp rice bowl|Quinoa bowl|Side salad|Iced tea'],
 [/huel/,'Vanilla protein drink|Chocolate protein drink|Coffee protein drink|Berry protein drink'],
 [/fruit stand/,'Fruit cup|Sliced apples|Banana|Pineapple cup|Orange juice'],
 [/beecher/,'Mac and cheese|Grilled cheese|Tomato soup|Turkey and cheddar sandwich|Cheese curds|Cheese snack box|Iced tea'],
 [/brooklyn tea/,'Earl Grey tea|Iced tea|Green tea|Chai latte|Iced matcha latte|Lemonade|Blueberry muffin|Croissant'],
 [/golden krust/,'Beef patty|Chicken patty|Vegetable patty|Jerk chicken|Rice and peas|Plantains|Ginger ale'],
 [/starbucks/,cafeList+'|Caramel macchiato|Vanilla sweet cream cold brew|Butter croissant|Blueberry muffin|Egg bites|Spinach feta wrap|Bacon gouda sandwich'],
 [/dunkin/,cafeList+'|Glazed donut|Boston cream donut|Hash browns|Sausage egg and cheese|Plain bagel'],
 [/dilettante|chocolat|bakery|bagel|beecher|zaro|butchie/,'Butter croissant|Blueberry muffin|Chocolate chip cookie|Bagel with cream cheese|Grilled cheese|Brownie|Hot chocolate|Iced latte|Coffee'],
 [/jamba|blend|juice|fruit stand/,'Strawberry banana smoothie|Mango smoothie|Green smoothie|Berry smoothie|Orange juice|Fruit cup|Acai bowl|Coconut water'],
 [/bubble tea/,'Taro milk tea|Mango green tea|Brown sugar boba|Jasmine milk tea|Iced latte|Matcha latte|Thai iced tea'],
 [/coffee|caff[eé]|peet|costa|cafe|café|vita|d.arte/,cafeList+'|Egg and cheese sandwich|Croissant|Banana bread|Berry oat bowl'],
 [/mcdonald/,'Big Mac|McChicken|Quarter Pounder|Cheeseburger|Chicken nuggets|Fries|Egg McMuffin|Hash browns|Apple pie|Iced coffee'],
 [/shake shack/,'ShackBurger|SmokeShack|Chicken Shack|Shroom burger|Crinkle cut fries|Cheese fries|Vanilla shake|Chocolate shake|Lemonade'],
 [/wendy|woody|burger|great state|greedy cow|black tap/,'Classic cheeseburger|Double cheeseburger|Veggie burger|Bacon burger|Chicken sandwich|Fries|Onion rings|Vanilla shake|Chocolate shake'],
 [/taco|mi casa|qdoba|dos toros/,'Chicken tacos|Steak burrito|Bean burrito|Chicken rice bowl|Veggie bowl|Cheese quesadilla|Chips and guacamole|Nachos|Lime soda'],
 [/sushi|poke|mito|hachi|soy & sake|bessou/,'Salmon rice bowl|Spicy tuna roll|Avocado roll|Teriyaki chicken|Tofu rice bowl|Cucumber salad|Edamame|Miso soup|Green tea'],
 [/bambuza/,'Chicken pho|Beef pho|Tofu banh mi|Pork banh mi|Fresh spring rolls|Vietnamese iced coffee|Noodle salad'],
 [/pei wei|chang|ramyun|nom wah|momofuku/,'Chicken dumplings|Spicy noodles|Vegetable fried rice|Chicken rice bowl|Spicy tofu rice bowl|Spring rolls|Sesame noodles|Iced tea'],
 [/indian|madhuban/,'Chicken tikka masala|Chana masala|Vegetable curry|Rice bowl|Naan|Samosa|Mango lassi|Chai'],
 [/halal|istanbul|naya|dromos/,'Chicken over rice|Falafel pita|Hummus and pita|Lamb gyro|Greek salad|Chicken shawarma|Falafel bowl|Baklava'],
 [/pizza|eataly|pallino|pza|villa russo|mozzlab/,'Margherita pizza|Pepperoni pizza|Cheese slice|Pesto pasta|Tomato basil pasta|Caprese sandwich|Caesar salad|Garlic bread|Tiramisu'],
 [/fish|salty|smith cove/,'Fish and chips|Clam chowder|Salmon salad|Shrimp tacos|Fish sandwich|Fries|Side salad|Lemonade'],
 [/wing|fuku|tender|pickles|bbq/,'Chicken tenders|Spicy chicken sandwich|Chicken wings|BBQ chicken wrap|Chicken salad|Fries|Coleslaw|Mac and cheese'],
 [/skillet|egg|eastward/,'Egg and cheese bagel|Breakfast burrito|Breakfast potatoes|Pancakes|Avocado toast|Chicken sandwich|Coffee|Orange juice'],
 [/evergreens|chopt|floret|field trip|fridge/,'Avocado crunch salad|Kale salad|Quinoa bowl|Falafel bowl|Spicy tofu rice bowl|Berry oat bowl|Hummus wrap|Fruit cup|Green juice'],
 [/dawg|wurst/,'Classic hot dog|Chili dog|Bratwurst|Veggie dog|Pretzel|Fries|Potato chips|Lemonade'],
 [/deli|sub|pret |melt|alidor|jimmy|golden krust/,'Turkey club|Italian sub|Chicken pesto wrap|Grilled cheese|Tomato soup|Hummus wrap|Chicken Caesar salad|Potato chips|Lemonade'],
 [/market|vending|hudson|dish d|sourced|grab and go|petit gourmet/,'Fruit cup|Trail mix|Protein bar|Hummus snack box|Berry oat bowl|Turkey sandwich|Veggie wrap|Orange juice|Iced tea'],
 [/brew|pub|tap|grill|whiskey|bar|tavern|wine|tasting|beer|pub|clarke|steak|meat company|lounge/,'Classic cheeseburger|Chicken sandwich|Turkey club|Caesar salad|Chicken wings|Fries|Pretzel|Onion rings|Iced tea|Ginger ale'],
 [/.*/,'Chicken pesto wrap|Turkey sandwich|Grilled cheese|Avocado crunch salad|Egg and cheese bagel|Berry oat bowl|Fruit cup|Chips|Lemonade']
]
const airportData={"SEA": [["A", "Caffe D'arte (A Gates)", "Near Gate A10", "after", "https://exploresea.org/concept/caffe-darte-a-gates/"], ["A", "Capitol Hill Food Hall", "Near Gate A4", "after", "https://exploresea.org/concept/capitol-hill-food-hall/"], ["A", "Floret by Café Flora", "Near Gate A1", "after", "https://exploresea.org/concept/floret-by-cafe-flora/"], ["A", "Seattle Beer Union", "Near Gate A10", "after", "https://exploresea.org/concept/seattle-beer-union/"], ["A", "Starbucks (A Gates)", "Near Gate A3", "after", "https://exploresea.org/concept/starbucks_a3/"], ["B", "LouLou Market and Bar", "Near Gate B3", "after", "https://exploresea.org/concept/loulou-market-and-bar/"], ["B", "McDonald's", "Near Gate B1", "after", "https://exploresea.org/concept/mcdonalds-b1/"], ["B", "Mi Casa Cantina", "Near Gate B8", "after", "https://exploresea.org/concept/mi-casa-cantina/"], ["B", "QDOBA Mexican Eats", "Central Terminal", "after", "https://exploresea.org/concept/qdoba-mexican-eats/"], ["B", "Rel'Lish Burger Lounge", "Near Gate B4", "after", "https://exploresea.org/concept/rellish-burger-lounge/"], ["B", "Starbucks (B Gates)", "Near Gate B7", "after", "https://exploresea.org/concept/starbucks-b7/"], ["C", "Buffalo Wild Wings", "Near Gate C2", "after", "https://exploresea.org/concept/buffalo-wild-wings/"], ["C", "Chili's", "Near Gate C2", "after", "https://exploresea.org/concept/chilis/"], ["C", "Dish D'Lish", "Near Gate C11", "after", "https://exploresea.org/concept/dish-dlish/"], ["C", "Great State Burger", "Near Gate C2", "after", "https://exploresea.org/concept/great-state-burger/"], ["C", "Hachi-ko", "Near Gate C10F", "after", "https://exploresea.org/concept/hachi-ko/"], ["C", "Le Grand Comptoir", "Near Gate C10F", "after", "https://exploresea.org/concept/le-grand-comptoir/"], ["C", "Nanny's Northwest BBQ Joint", "Near Gate C2", "after", "https://exploresea.org/concept/nannys-northwest-bbq-joint/"], ["C", "Ninth & Pike", "Near Gate C10", "after", "https://exploresea.org/concept/ninth-pike/"], ["C", "Olympia Coffee", "Near Gate C2", "after", "https://exploresea.org/concept/olympia-coffee/"], ["C", "Port of Subs", "Near Gate C2", "after", "https://exploresea.org/concept/port-of-subs/"], ["C", "Skillet (C Gates)", "Near Gate C10", "after", "https://exploresea.org/concept/skillet-c-gates/"], ["C", "Starbucks (C Gates)", "Near Gate C10F", "after", "https://exploresea.org/concept/starbucks-10f/"], ["C", "Wanderlust", "Near Gate C2", "after", "https://exploresea.org/concept/wanderlust/"], ["D", "Ballard Brew Hall", "Near Gate D7", "after", "https://exploresea.org/concept/ballard-brew-hall/"], ["D", "Camden Food Co.", "Near Gate D5", "after", "https://exploresea.org/concept/camden-food-co/"], ["D", "Neighborhood Bubble Tea & Coffee", "Near Gate D21", "after", "https://exploresea.org/concept/neighborhood-bubble-tea-coffee/"], ["D", "Poke to the Max", "Near Gate D6", "after", "https://exploresea.org/concept/poke-to-the-max/"], ["D", "Seattle Dawg House", "Near Gate D3", "after", "https://exploresea.org/concept/seattle-dawg-house/"], ["D", "Starbucks (D Gates)", "Near Gate D2", "after", "https://exploresea.org/concept/starbucks-d2/"], ["N", "Bad Egg Breakfast Bar", "Near Gate N5", "after", "https://exploresea.org/concept/bad-egg-breakfast-bar/"], ["N", "Bambuza Vietnam Kitchen & Bar", "Near Gate N19", "after", "https://exploresea.org/concept/bambuza-vietnam-kitchen-bar/"], ["N", "Beecher's Handmade Cheese", "Near Gate N11", "after", "https://exploresea.org/concept/beechers-handmade-cheese-2/"], ["N", "Caffé D'arte (N Gates)", "Near Gate N13", "after", "https://exploresea.org/concept/caffe-darte/"], ["N", "Caffe Vita", "Near Gate N11", "after", "https://exploresea.org/concept/caffe-vita/"], ["N", "Costa Coffee", "Near Gate N10", "after", "https://exploresea.org/concept/costa-coffee/"], ["N", "EMBARQUE Whiskey Grill", "Near Gate N3", "after", "https://exploresea.org/concept/embarque-whiskey-grill/"], ["N", "Lil Woody's", "Near Gate N8", "after", "https://exploresea.org/concept/lil-woodys/"], ["N", "Open Space Tap Room", "Near Gate N10", "after", "https://exploresea.org/concept/open-space-tap-room/"], ["N", "P.F. Chang's", "Near Gate N11", "after", "https://exploresea.org/concept/p-f-changs/"], ["N", "Skillet (N Gates)", "Near Gate N18", "after", "https://exploresea.org/concept/skillet/"], ["N", "Sky Gamerz", "Near Gate N20", "after", "https://exploresea.org/concept/sky-gamerz/"], ["N", "Village Pub", "Near Gate N9", "after", "https://exploresea.org/concept/village-pub/"], ["N", "Wendy's", "Near Gate N11", "after", "https://exploresea.org/concept/wendys/"], ["S", "Greedy Cow Burger", "Near Gate S3", "after", "https://exploresea.org/concept/greedy-cow-burger/"], ["S", "Moe's Indian Kitchen", "Near Gate S9", "after", "https://exploresea.org/concept/moes-indian-kitchen/"], ["S", "Peet's Coffee", "Near Gate S9", "after", "https://exploresea.org/concept/peets-coffee/"], ["S", "Smith Cove", "Near Gate S2", "after", "https://exploresea.org/concept/smith-cove/"], ["central", "BrewTop Social", "Central Terminal", "after", "https://exploresea.org/concept/brewtop-social/"], ["central", "Dilettante Mocha Café", "Central Terminal", "after", "https://exploresea.org/concept/dilettante-chocolates-mocha-cafe/"], ["central", "Evergreens", "Central Terminal", "after", "https://exploresea.org/concept/evergreens-salad/"], ["central", "Koi Shi Sushi Bento", "Central Terminal", "after", "https://exploresea.org/concept/koi-shi-sushi-bento/"], ["central", "Lucky Louie Fish Shack", "Central Terminal", "after", "https://exploresea.org/concept/lucky-louie-fish-shack/"], ["central", "Pallino", "Central Terminal", "after", "https://exploresea.org/concept/pallino/"], ["central", "Pei Wei Asian Kitchen", "Central Terminal", "after", "https://exploresea.org/concept/pei-wei-asian-kitchen/"], ["central", "Salty's at the SEA", "Central Terminal", "after", "https://exploresea.org/concept/saltys-at-the-sea/"], ["central", "Starbucks Evenings (Central Terminal)", "Central Terminal", "after", "https://exploresea.org/concept/starbucks-evenings/"], ["central", "Taco Street", "Central Terminal", "after", "https://exploresea.org/concept/taco-street/"], ["central", "Vyne Washington Tasting Room", "Central Terminal", "after", "https://exploresea.org/concept/vyne-washington-wine-bar/"], ["ticketing", "Neighborhood Cafe", "Near Checkpoint 4", "before", "https://exploresea.org/concept/neighborhood-cafe/"], ["ticketing", "Sourced Market", "Ticketing Near Checkpoint 4", "before", "https://exploresea.org/concept/sourced-maket/"], ["baggage", "Starbucks (Baggage Claim)", "Near Baggage Claim 6", "before", "https://exploresea.org/concept/starbucks-baggage-claim-6/"]], "JFK": [["1", "Arrivals Eatery", "Level 1, near Arrivals", "before", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+1"], ["1", "Downtown Market", "Level 3, near gates 1 and 2", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+1"], ["1", "Dunkin'", "Food Court", "before", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+1"], ["1", "Dunkin' Express", "Level 1, near Arrivals west side", "before", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+1"], ["1", "Dunkin' Express", "Level 3, near gate 6", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+1"], ["1", "Eat & Go Istanbul", "Level 3, near gate 5", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+1"], ["1", "Euro Cafe", "Level 1, near Arrivals", "before", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+1"], ["1", "Farmer's Fridge", "Level 4", "before", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+1"], ["1", "Farmer's Fridge", "Level 3, near gate 3", "before", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+1"], ["1", "Flying Tacos", "Level 4, near Food Court", "before", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+1"], ["1", "Madhuban Modern Indian", "Level 4, near Food Court", "before", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+1"], ["1", "McDonald's", "Level 4, near Food Court", "before", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+1"], ["1", "Midtown Bistro", "Level 3, near gate 4", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+1"], ["1", "NY Fresh Subs", "Level 4, near Food Court", "before", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+1"], ["1", "Pizza Pub", "Level 3, near gate 6", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+1"], ["1", "PZA", "Level 4, near Food Court", "before", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+1"], ["1", "Shin Ramyun", "Level 4, near Food Court", "before", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+1"], ["1", "Soho Bites", "Level 3, near gate 3", "unknown", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+1"], ["1", "Soy & Sake", "Level 3, near gate 6", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+1"], ["1", "Starbucks", "Level 3, near gate 3", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+1"], ["1", "Taste of NY", "Level 3, near gate 4", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+1"], ["1", "The Local @ JFK", "Level 3, near gate 5", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+1"], ["1", "Uptown Bar", "Level 3, near gate 7", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+1"], ["1", "Uptown Market", "Level 3, near gate 7", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+1"], ["1", "Wurst Sausages", "Level 4, near Food Court", "before", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+1"], ["4", "Beacon Bar & Kitchen", "Level 1, near gate A11", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Bessou", "Level 3, near Retail Hall", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Boulton & Watt", "Level 3, near gates A3 & A5", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Brooklyn Deli", "Level 3, near gate B34", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Brooklyn Tea & Market", "Level 3, near gate B28", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "CHOPT", "Level 3, near Retail Hall", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Dos Toros", "Level 3, near Retail Hall", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Dunkin'", "Arrival Lounge", "before", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Dunkin'", "gate B34", "unknown", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Eastward Long Island Kitchen", "Level 2, near gate B46", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Eataly", "Level 3, near gate B32", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Farmer's Fridge", "Level 3", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Farmer's Fridge", "Level 1, near gate A9", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Farmer's Fridge", "Level 1, near Arrivals", "before", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Farmer's Fridge", "Level 3, near gate B26", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Field Trip", "Level 3, near Retail Hall", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Five Borough Food Hall", "Level 3, near West Retail Hall", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Five Borough Food Hall Apothecary Bar", "Level 3, near Five Borough Food Hall", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Five Borough Food Hall Deli", "Level 3, near Five Borough Food Hall", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Five Borough Food Hall Dromos Greek", "Level 3", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Five Borough Food Hall For Five Coffee", "Level 3", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Five Borough Food Hall Mango Taco Truck", "Level 3", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Five Borough Food Hall Pizza", "Level 3", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Flatiron Coffee", "Level 3, near Retail Hall", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Gotham Speakeasy", "Level 3, near gate B36", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Hunt & Fish Club", "Level 3, near gate B34", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Jamba Juice", "Level 3, near gate B27", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "McDonald's", "Level 3, near Retail Hall", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Melt Shop", "Level 3", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Mi Casa Cantina", "Level 3, near gate B22", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Pizza Vino", "Level 3, near gate B29", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Pizza Vino Bar", "Level 3, near gate B29", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Shake Shack", "Level 3, near gate B22", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Shake Shack", "Level 3, near gate B37", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Starbucks", "Level 3, near gate B26", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Starbucks", "Level 3, near gate A2", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Starbucks", "Level 3, near gate B20", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "The Brooklyn Counter", "Level 3, near gate A2", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "The Palm", "Level 3, near Retail Hall", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Van Wyck Bar & Grill", "Level 3, near gate B38", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["4", "Villa Russo", "Level 3, near gate B24", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+4"], ["5", "Aunt Butchie's Bakery Café", "Level 3, near gate 512", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+5"], ["5", "Dunkin'", "Check-In", "before", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+5"], ["5", "Dunkin'", "Baggage Claim", "before", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+5"], ["5", "Dunkin'", "Marketplace", "unknown", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+5"], ["5", "Eataly Restaurant", "Level 3, near gate 509", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+5"], ["5", "Eataly Wine Bar", "Level 3, near gate 519", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+5"], ["5", "Farmer's Fridge", "Level 1, near Arrivals", "before", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+5"], ["5", "Farmer's Fridge", "Level 3, near gate 507", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+5"], ["5", "Jacob's Pickles", "Level 3, near gate 508", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+5"], ["5", "Jamba Juice/CIBO Express", "Level 3, near Marketplace", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+5"], ["5", "Leon's Bagels", "Level 3, near gate 505", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+5"], ["5", "Melt Shop", "Level 3, near gate 525", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+5"], ["5", "MozzLab", "Level 3, near gates 506", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+5"], ["5", "Nom Wah Bar", "Level 3, near gates 525", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+5"], ["5", "Nom Wah Restaurant", "Level 3, near gates 525", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+5"], ["5", "Re:Vive Bar", "Level 3, near gate 515", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+5"], ["5", "Shake Shack", "Level 3, near Marketplace", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+5"], ["5", "Starbucks", "Level 3, near Center Node", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+5"], ["5", "The Halal Guys", "Level 3, near gates 525", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+5"], ["6", "Aigner Chocolates", "Gate 601", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+6"], ["6", "Alidoro", "Grand Hall", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+6"], ["6", "BKLYN Blend", "Grand Hall", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+6"], ["6", "Brooklyn Brewery", "Grand Hall", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+6"], ["6", "Chelsea Outpost by Hudson", "Arrivals", "before", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+6"], ["6", "City Square Central by Hudson", "Grand Hall", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+6"], ["6", "Di Fara Pizza", "Grand Hall", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+6"], ["6", "Farmer’s Fridge", "Arrivals", "before", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+6"], ["6", "For Five Coffee", "Gate 607", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+6"], ["6", "fuku", "Grand Hall", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+6"], ["6", "Huel Vending Machine", "Location unconfirmed", "unknown", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+6"], ["6", "ily", "Location unconfirmed", "unknown", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+6"], ["6", "PJ Clarke’s", "Gate 607", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+6"], ["6", "Skyline Central by Hudson", "Gate 606", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+6"], ["6", "Starbucks", "Grand Hall", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+6"], ["6", "The Fruit Stand Vending Machine", "Location unconfirmed", "unknown", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+6"], ["8", "Alidoro", "Level 3, near gate 41", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Bagel Boss", "Level 3, near Food Hall", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "BKLYN Blend", "Level 3, near gate 12", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Black Star Bakery & Cafe", "Level 3, near Food Hall", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Bowery Meat Company", "Level 3, near gate 6", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Cobblestones Biergarten & Bar", "Level 3, near Food Hall", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Dos Toros Taqueria", "Level 3, near gate 33", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Dos Toros Tequila Bar", "Level 3, near gate 33", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Dunkin'", "Baggage Claim", "before", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Dunkin'", "The Great Hall", "unknown", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Dunkin'", "gates 39", "unknown", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Eataly", "Level 3, near gate 43", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Eataly Wine Bar", "Level 3, near gate 45", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Farmer's Fridge", "Level 3", "before", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Farmer's Fridge", "Level 3", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Farmer's Fridge", "Level 3", "before", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Farmer's Fridge", "Level 1", "before", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Guy Fieri's Flavortown", "Level 3, near Food Hall", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Jimmy John's", "Level 1, near Baggage Claim", "before", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Mito", "Level 3, near Food Hall", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Naya", "Level 3, near Food Hall", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Neir's Tavern", "Level 3, near gate 32", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Nolita Wine Bar", "Level 3, near gate 6", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Peach Palace by Momofuku", "Level 3, near The Great Hall", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Petit Gourmet", "Level 3", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Pret a Manger", "Level 3, near gate 4", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Pret a Manger", "Level 3, near gate 44", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Pret a Manger", "Level 3", "before", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Shake Shack", "Level 3, near gate 12", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Starbucks", "Level 3, near gate 46", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Starbucks", "Level 3, near gate 10", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Tender Crush", "Level 3, near gate 41", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "The Bar by Black Tap", "Level 3, near gate 36", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "The Blinded Tiger", "Level 3, near The Great Hall", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "The Golden Krust", "Level 1, near Arrivals / Baggage Claim", "before", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"], ["8", "Zaro's Family Bakery", "Level 3, near gate 35", "after", "https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+8"]]}
let venues=[],area='',restaurantIndex=-1
function areaTitle(t){return ({central:'Central Terminal',ticketing:'Ticketing',baggage:'Baggage claim'})[t]||t}
function loadArea(t){
 viewPanel('browse');
 area=t
 const {airport,gate,term}=trip
 const gs=airport==='LAX'?Object.keys(lax.gates[term]):gateSets[airport][term]
 const gatePos=gs.indexOf(gate)/Math.max(1,gs.length-1)
 venues=airportData[airport].filter(v=>v[0]===t).map(([section,name,loc,zone,url],i,arr)=>{
  const point=loc.match(/gates? ([A-Z]?\d+[A-Z]?)/i)?.[1]?.toUpperCase()
  const ratio=gs.includes(point)?gs.indexOf(point)/(gs.length-1):(i+1)/(arr.length+1)
  const eligible=zone==='after'&&(t===term||t==='central'&&!['N','S'].includes(term))
  return {name,loc,zone,url,eligible,x:50+ratio*370,endX:50+gatePos*370,travel:2+Math.round(Math.abs(gatePos-ratio)*6)+(t==='central'?5:0)}
 })
 shops.splice(0,shops.length,...venues.map((v,i)=>v.name+' · '+v.loc+' #'+(i+1)))
 menu=venues.flatMap((v,i)=>{
  const source=lookup(airport,t,v)
  if(source){
   v.source='Airport menu';v.link=source.url
   return Object.entries(source.items).map(([name,price],k)=>{
    const drink=/spring water|diet coke|coke|lemonade|smoothie|cold foam|espresso|drip coffee|coffee|cold brew|tea\b|lemonade|water|latte|soda|cappuccino|juice|americano|espresso|macchiato|matcha|mocha|pepsi|sprite|cola|chai\b|ginger ale|lemonade|milkshake/i.test(name)&&!/sandwich|muffin|cake|cookie|combo/i.test(name)
    const total=Math.round((parseFloat(price)+3)*100)/100
    return {name,id:i*1000+k,venue:i,shop:shops[i],eligible:v.eligible,drink,veg:/\bvegan\b/i.test(name)?'Vegan':'',total,eta:v.travel+(drink?6:12),desc:'Listed $'+price+' · '+(drink?'Drink':'Food'),routeStart:v.x,routeEnd:v.endX}
   })
  }
  if(!$('examples').checked){v.source='Menu unavailable';return []}
  const key=Object.keys(branded).find(k=>v.name.toLowerCase().includes(k)&&!/tequila bar/i.test(v.name))
  const local=v.name.startsWith('Floret')
  v.source=local?'Published menu':key?'Brand menu':'Sample menu'
  const names=local?Object.keys(floret):key?branded[key]:recipe.find(([p])=>p.test(v.name.toLowerCase()))[1].split('|')
  return [...new Set([...names,...(key||local?[]:['Bottled water','Sparkling water'])])].map((name,k)=>{
   const drink=local?k>=27:/latte|water|boba|mocha|americano|coffee|tea\b|milk|protein drink|shake|smoothie|juice|lemonade|ale$|soda|macchiato|espresso|cappuccino|brew|chai|chocolate$|\blassi/i.test(name)
   const side=/fruit cup|fries|chips|bar$|cookie|croissant|muffin|donut|bread|salad$|pretzel|hummus snack|brownie|edamame|mix|rings/i.test(name)
   const veg=/^avocado roll|^fruit cup|^spicy tofu rice bowl|^hummus wrap|^berry oat bowl|^kale salad|^quinoa bowl|^avocado crunch|^edamame|^green juice/i.test(name)?'Vegan':/grilled cheese|veggie|egg and cheese|margherita|cheese slice|cheese quesadilla|avocado toast|vegetable fried|caprese/i.test(name)?'Vegetarian':''
   return {name,id:i*1000+k,venue:i,shop:shops[i],eligible:v.eligible,drink,veg,total:local?floret[name]+3:/water/i.test(name)?6:drink?9+k%3:side?8+k%4:14+k%6,eta:v.travel+(drink?6:side?7:12)+k%4,desc:[veg,drink?'Drink':side?'Light bite':'Food'].filter(Boolean).join(' · '),routeStart:v.x,routeEnd:v.endX}
  })
 })
 filter='';restaurantIndex=-1;$('q').value='';$('findShop').value='';clearChat();search()
}
function selectVenue(i){
 viewPanel('meal');restaurantIndex=i;filter=shops[i]||'';$('q').value='';clearChat();search();$('meal').scrollIntoView({behavior:'smooth'})
}
function drawDirectory(){
 $('zoom').hidden=true;$('mapTitle').textContent=trip.airport+' map';$('gateTag').textContent='Pickup · '+trip.gate
 $('map').replaceChildren()
 if(trip.airport==='LAX'){showAirport()}else{
 const tabs=document.createElement('div');tabs.className='areaTabs'
 for(const t of new Set(airportData[trip.airport].map(v=>v[0]))){
  const b=document.createElement('button');b.type='button';b.textContent=trip.airport==='SEA'?areaTitle(t):'T'+t;b.className=area===t?'green':'ghost'
  b.onclick=()=>{loadArea(t);viewPanel('mapCard')};tabs.append(b)
 }
 $('zones').replaceChildren(tabs);floorPlan()
 $('legend').innerHTML='<a href="'+(trip.airport==='SEA'?'https://exploresea.org/dining/':'https://www.jfkairport.com/dine-shop-relax/food?structureName=Terminal+'+area)+'" target="_blank" rel="noopener">Official dining directory ↗</a> · Sample gates and ETAs'
 }
 $('directoryNote').textContent=(area!==trip.term?'Browsing '+areaTitle(area)+' · Pickup remains at gate '+trip.gate+'. ':'')+'Published prices may change. Delivery, photos and checkout are illustrative.'
 jumpLinks()

 $('shops').replaceChildren()
 const q=$('findShop').value.toLowerCase()
 let count=0
 venues.forEach((v,i)=>{
 const rows=menu.filter(r=>r.venue===i)
 if(!rows.length)return
 if(q&&![v.name,v.loc,...rows.map(r=>r.name)].some(s=>s.toLowerCase().includes(q)))return
 count++
 const min=Math.min(...rows.map(r=>r.eta)),max=Math.max(...rows.map(r=>r.eta))
 const b=document.createElement('button');b.className=restaurantIndex===i?'chosen':''
 b.innerHTML='<span class=num>'+(i+1)+'</span><div>'+esc(v.name)+'<small>'+esc(v.loc)+' · '+v.source+'</small></div><b>'+(v.eligible?min+'–'+max+' min':v.zone==='before'?'Pre-security':v.zone==='after'?'Other area':'Unconfirmed')+'<small>'+(v.eligible?(min+8>trip.minutes?'Too late':rows.length+' items'):'Browse only')+'</small></b>'
 b.onclick=()=>selectVenue(i);$('shops').append(b)
 })
 $('countLabel').textContent=count+' of '+venues.length+' locations · '+menu.length+' items in this area'
 if(!count)$('shops').textContent=q?'No matches. Clear the search or try another terminal.':'No sourced menus here yet. Choose a listed area above or enable demo menus.'
}
function directoryQuery(query){
 const words=query.toLowerCase().replace(/[^a-z0-9]+/g,' ').split(' ').filter(w=>w.length>2&&!/^(the|for|want|something|like|can|have|please|give|order|from|with|some|what|only|under|and|show|recommend|any|before|boarding|fastest|cheapest|less|than|food|quick|find|within|dollars|meal|dinner|lunch|breakfast|you|get|could|would|your|options|another|option|else|different|cheaper|faster|more|how|about|gate|minutes|vegetarian|vegan|available|budget|hungry|eat|need|good|drink|drinks)$/.test(w))
 const list=menu.filter(r=>!filter||r.shop===filter)
 const named=venues.find(v=>query.toLowerCase().includes(v.name.toLowerCase().split(' (')[0]))
 const results=list.filter(r=>!named||venues[r.venue].name===named.name).map(r=>{
 const name=r.name.toLowerCase(),v=venues[r.venue].name.toLowerCase()
 const score=words.reduce((n,w)=>n+(name.includes(w)?3:v.includes(w)?1:0),0)+(query.toLowerCase().includes(name)?10:0)
 return {...r,score}
 }).filter(r=>!words.length||r.score>0)
 return results.sort((a,b)=>b.score-a.score||Number(b.eligible)-Number(a.eligible)||Number(a.drink)-Number(b.drink)||a.eta-b.eta)
}
async function remoteSearch(){
 drawDirectory();const v=venues[restaurantIndex]
 $('menuTitle').textContent=v?v.name:'All menus'
 $('foods').replaceChildren();$('info').replaceChildren()
 const q=$('q').value.trim(),rows=directoryQuery(q),cap=+$('cap').value||20
 $('info').textContent=rows.length+' items · Simulated prices and availability. '
 if(v?.link||!v&&!$('examples').checked)$('info').textContent=rows.length+' published selections · $3 simulated delivery included. Prices marked + are starting prices. '
 if(v?.link){const link=document.createElement('a');link.href=v.link;link.target='_blank';link.rel='noopener';link.textContent='View source menu ↗';$('info').append(link,' · ')}
 if(v&&!rows.length&&!q)$('info').textContent='No published items here yet. '

 if(v){const a=document.createElement('a');a.href=v.url;a.target='_blank';a.rel='noopener';a.textContent='Airport directory ↗';$('info').append(a)
 const brand=Object.keys(brandLinks).find(k=>v.name.toLowerCase().replaceAll('’',"'").includes(k))
 if(brand&&!v.link){
 const b=a.cloneNode();b.href=brand==='floret'?'https://florarestaurantgroup.com/wp-content/uploads/2026/11/Menu-11.25.26.pdf':brandLinks[brand];b.textContent=brand==='floret'?'Full menu PDF ↗':'Restaurant website ↗'
 $('info').append(' · ',b)
 }}
 let pick=null
 if(hasRank&&q&&rows.length){
 const seq=rev,options=rows.filter(r=>r.eligible&&r.eta+8<=trip.minutes&&r.total<=cap).slice(0,36)
 if(options.length){
 $('info').append(' Checking matches…')
 try{
 const reply=await api('/rank',{q,items:options.map(r=>r.name+' | '+venues[r.venue].name+' | $'+r.total+' | '+r.eta+' min')})
 if(seq!==rev)return
 pick=options[reply.index]
 $('info').lastChild.textContent=pick?' Ranked by Ollama · '+reply.model:' No model match.'
 if(pick)rows.unshift(...rows.splice(rows.indexOf(pick),1))
 }catch{if(seq!==rev)return;$('info').lastChild.textContent=' Menu search only · Ollama offline.'}
 }
 }
 const renderBatch=()=>{
 $('moreItems')?.remove()
 for(const r of rows.splice(0,24)){
 const el=document.createElement('article')
 const status=!r.eligible?'Browse only':r.eta+8>trip.minutes?'Too late':r.total>cap?'Over budget':''
 if(pick===r)el.className='pick'
 el.innerHTML='<div><small>'+(pick===r?'OLLAMA PICK · ':'')+esc(venues[r.venue].name)+' · '+(r.eligible?r.eta+' min':'Menu only')+'</small><h3>'+esc(r.name)+'</h3><small>'+r.desc+(status?' · '+status:'')+'</small></div><button>$'+r.total+(status?'':' +')+'</button>'
 const b=el.querySelector('button');b.disabled=!!status;b.onclick=()=>buyRemote(r);$('foods').append(el)
 }
 if(rows.length){
 const b=document.createElement('button');b.id='moreItems';b.type='button';b.className='ghost';b.textContent='Show more · '+rows.length+' remaining';b.onclick=renderBatch;$('foods').append(b)
 }
 }
 renderBatch()
}
function buyRemote(r){if(r.eligible&&r.eta+8<=trip.minutes)buy({...r,shop:venues[r.venue].name})}
async function remoteChat(text,version){
 if(!menu.length){bubble('No sourced menu in this area. Choose an area under Restaurants first.');return}
 const q=text.toLowerCase(),last=menu.find(r=>r.id===memory.last)
 if(/allerg|celiac|gluten.free|nut.free/.test(q)){bubble('Please check allergens directly with the restaurant. Ingredients are unverified.');return}
 if(last&&/^(why|how long|how much|where|what.s in)/.test(q)){bubble(last.name+' from '+venues[last.venue].name+' costs $'+last.total+' delivered. It takes about '+last.eta+' minutes, leaving '+(trip.minutes-last.eta)+' minutes before boarding.');return}
 const price=q.match(/(under|below|up to|budget|\$)\s*\$?(\d+)/)
 if(price)memory.limit=+price[2]-(/under|below/.test(price[1])?0.01:0)
 if(/vegan|vegetarian/.test(q))memory.diet=q.includes('vegan')?'vegan':'vegetarian'
 if(/no restrictions/.test(q))delete memory.diet
 context()
 const cap=Math.min(+$('cap').value||35,memory.limit??Infinity)
 let matches=directoryQuery(text);let rows=(matches.length&&!/another|cheaper|faster/.test(q)?matches:directoryQuery("")).filter(r=>r.eligible&&r.eta+8<=trip.minutes&&r.total<=cap&&(!memory.diet||r.veg==='Vegan'||memory.diet==='vegetarian'&&r.veg))
 const follow=last&&/another|else|different|cheaper|faster/.test(q)
 if(follow)rows=rows.filter(r=>r.name!==last.name&&r.drink===last.drink&&(!q.includes('cheaper')||r.total<last.total)&&(!q.includes('faster')||r.eta<last.eta))
 if(/drink|beverage/.test(q))rows=rows.filter(r=>r.drink)
 else if(!follow&&!/latte|water|coffee|tea\b|brew|mocha|smoothie|juice|espresso|americano|milk|lemonade|cappuccino|shake|chai|matcha/.test(q))rows=rows.filter(r=>!r.drink)
 if(/\bmeal\b/.test(q))rows=rows.filter(r=>r.desc.endsWith('Food'))
 if(/latte|cold brew|cappuccino|americano|mocha|espresso/.test(q)){
 const wanted=q.match(/iced matcha latte|iced latte|hot latte|latte|cold brew|cappuccino|americano|mocha|espresso/)[0]
 rows=rows.filter(r=>r.name.toLowerCase().includes(wanted))
 }
 if(q.includes('cheapest'))rows.sort((a,b)=>a.total-b.total)
 if(q.includes('fastest'))rows.sort((a,b)=>a.eta-b.eta)
 if(!rows.length){bubble('I couldn’t match that request in this area with your budget and boarding time. Open Restaurants to see which items are too late or over budget.');chips(['Fastest meal','Show drinks']);return}
 let label='Menu filters',index=0
 if(/fastest|cheapest/.test(q))rows=rows.filter(r=>q.includes('fastest')?r.eta===rows[0].eta:r.total===rows[0].total)
 const unique=[...new Map(rows.slice().reverse().map(r=>[r.name,r])).values()].reverse()
 rows=[...new Set([...rows.slice(0,4),...unique])].slice(0,36)
 if(!hasRank){
 if(!matches.length&&!follow&&!/fastest|cheapest|meal|food|drink|recommend|hungry/.test(q)){bubble('No listed match. Try another food or select a different area.');return}
 label='Menu filters · Web demo'
 }else try{
 const result=await api('/rank',{q:follow?'Another '+(last.drink?'drink':'meal')+' instead of '+last.name+' '+text:text,items:rows.map(r=>r.name+' | '+venues[r.venue].name+' | $'+r.total+' | '+r.eta+' min')})
 if(version!==epoch)return
 index=result.index
 if(!rows[index]){bubble('I couldn’t find that on the listed menus. Try a different dish or area.');return}
 label='Ollama · '+result.model
 }catch{if(version!==epoch)return;if(!matches.length&&!follow){bubble('Ollama is unavailable. Try searching by dish name.');return}label='Menu filters · AI unavailable or busy'}
 const r=rows[index],v=venues[r.venue]
 memory.last=r.id
 const b=bubble(r.name+' · '+v.name+' · '+v.loc)
 const line=document.createElement('div');line.className='mealcard';line.textContent=label+' · '+(v.source||'Sample')+' · $'+r.total+' delivered · '+r.eta+' min · '+(trip.minutes-r.eta)+' min before boarding'
 const btn=document.createElement('button');btn.type='button';btn.textContent='Review order →';btn.onclick=()=>buyRemote(r)
 b.append(line,btn);chips(['Another option','Something cheaper','How long will it take?']);thread.scrollTop=thread.scrollHeight
}
