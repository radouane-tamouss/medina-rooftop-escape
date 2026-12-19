// Each chapter needs a fresh event, so a single landing cannot skip a scene.
export const scenes=[
 ['First cut','Salma · Camera','“Younes, they’re showing our film on the old tannery wall tonight. We’ve got forty seconds of empty rooftops. Give me an opening shot.”','Land a kickflip or heelflip. Swipe up on the right or press X.','Land a flip'],
 ['Brass and stone','Younes · Rider','“My dad welded that first rail from a broken market stall. Keep the sound on this time. He’ll know it’s his.”','Ride a rail and exit a grind or boardslide. Hold W or push forward on the left from the starting marker to reach the first rail.','Grind and exit'],
 ['One breath','Salma · Camera','“The sun’s gone behind the tower. One last take. Give me three moves before the streetlights come on.”','Link three moves after this cut, with less than 3.35 seconds between them.','Link three moves'],
 ['After dark','Younes · Rider','“When the wheels hit the brass, Dad whistled from the back row. By the credits everyone was stomping in time.”','The film is complete. Your gold jacket is unlocked for every skate session.','']
]
export function captured(index,p){
 if(index===0)return ['flip','heel','tre'].includes(p.lastTrick)
 if(index===1)return ['grind','slide'].includes(p.lastTrick)
 return index===2&&p.chain>=3
}
