"use strict";
window.FT = {};
// Keep distant garden beds out of the camera and reflection passes when indoors.
FT.spatialGroups=function(items, location){
  if(items.length<60)return [items];
  const groups=new Map();
  for(const item of items){
    const [x,d]=location(item),key=Math.floor(x/7)+','+Math.floor(d/8);
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(item);
  }
  return Array.from(groups.values());
};
// All site coordinates are metres: x across from the family side, d inland from the road.
FT.layout = {
  plot: [[0,0],[17.3,.23],[17.22,14.54],[17.1,24.2],[17.1,42.28],[0,42.28],[.16,24.1],[.06,14.3]],
  shell: [3.05,23.7,13.5,38.45],
  driveway: [13.72,0,16.87,35.80],
  porch: [3.0,20.8,9.4,23.8],
  roof: [8.57,22.78,13.30,29.25],
  pergola: [10.19,26.05,13.13,29.05],
  // Individual wall runs leave physical openings. The plan and meshes use this same list.
  walls: [
    [3.05,23.7,3.33,23.7],[8.36,23.7,9.65,23.7],[10.77,23.7,11.55,23.7],[11.55,23.7,13.5,23.7],
    [3.05,23.7,3.05,24.03],[3.05,31.50,3.05,32.15],[3.05,34.52,3.05,36.40],[3.05,37.90,3.05,38.45],
    [13.5,23.7,13.5,25.7],[13.5,27.05,13.5,30.3],[13.5,31.65,13.5,36.2],[13.5,37.1,13.5,38.45],
    [3.05,38.45,5.27,38.45],[7.42,38.45,8.7,38.45],[10.35,38.45,13.5,38.45],
    [8.49,23.7,8.49,25.6],[8.49,26.49,8.49,28.17],[8.49,29.12,8.49,31.50],[8.49,32.44,8.49,34.89],
    [8.49,25.92,13.5,25.92],[8.49,30.36,13.5,30.36],[8.60,34.89,13.5,34.89],
    [11.65,27.9,13.5,27.9],[11.65,27.9,11.65,29.48],[11.65,30.26,11.65,30.36],
    [11.65,32.49,13.5,32.49],[11.65,32.49,11.65,34.02],[11.65,34.79,11.65,34.89],
    [7.46,34.89,7.75,34.89],[7.46,34.89,7.46,38.45],
    [3.05,33.89,4.03,33.89],[4.90,33.89,5.27,33.89],[5.27,33.89,5.27,38.45],
    [3.05,36.18,4.04,36.18],[4.92,36.18,5.27,36.18],
    [3.05,31.56,5.98,31.56],
    [11.26,34.89,11.26,35.4],[11.26,36.17,11.26,36.8],[11.26,37.54,11.26,38.45],
    [11.26,36.6,13.5,36.6],[11.1,23.7,11.1,24.19],[11.1,24.98,11.1,25.92]
  ],
  windows:[[3.05,24.03,3.05,30.52],[3.05,30.52,3.05,31.5],[3.05,32.15,3.05,34.52],[3.05,36.40,3.05,37.90],[13.5,25.7,13.5,27.05],[13.5,30.3,13.5,31.65],[13.5,36.2,13.5,37.1],[8.7,38.45,10.35,38.45]],
  gardenBeds:{
    westBed:[[.12,.24],[2.94,.45],[3.85,3.78],[2.86,7.88],[1.92,10.35],[2.26,12.67],[4.38,15.0],[5.46,16.78],[5.14,18.33],[3.61,19.21],[2.40,20.55],[1.12,22.23],[.25,23.06]],
    canopyBed:[[6.0,8.6],[7.31,7.15],[8.87,6.1],[10.58,5.20],[12.04,5.50],[12.12,6.63],[11.65,7.44],[11.12,8.30],[10.68,9.64],[9.54,10.81],[8.24,11.5],[6.94,11.15]],
    porchBorder:[[6.38,19.97],[7.15,19.12],[8.29,18.85],[8.96,19.16],[9.63,20.24],[9.30,20.91],[8.41,21.14],[7.45,20.72]]
  },
  trees:[[7.81,10.60,8.86],[2.34,14.37,5.71],[8.94,20.10,3.20],[1.4,6.7,6.6],[1.08,19.8,6.1],[.94,34.5,5.2],[15,40.5,6.2],[3.5,40.25,5.4]],
  planLabels:[[5.85,25.70,"Living"],[9.72,25,"Family lounge"],[9.38,36.7,"Main suite"],[10.55,27.55,"Guest 1"],[10.55,32.12,"Guest 2"],[5.55,29.70,"Dining"],[5.50,33.75,"Kitchen"],[5.78,21.86,"Verandah"]]

};
FT.stops = [
  {n:"Site plan",group:"The site",ref:"site",desc:"The marked plot, from the road to the rear garden.",eye:[8.55,20,56],at:[8.55,20.04,0],fov:48},
  {n:"Entrance gate",group:"Arrival",ref:"gate",desc:"The timber gate opens onto the right-hand approach.",eye:[15.42,-3.7,1.72],at:[10.8,21.7,2.05],fov:61},
  {n:"Garden approach",group:"Arrival",ref:"approach",desc:"Across the lawn, the deep verandah and planted roof edge come into view.",eye:[15.35,3.40,1.13],at:[12.067,10.696,1.279],fov:36.868},
  {n:"Corner verandah",group:"Garden rooms",ref:"verandah",desc:"Look back over the buffalo-grass lawn from the sheltered seating area.",eye:[5.32,23.36,1.46],at:[8.86,8.24,1.84],fov:66},
  {n:"Living room",group:"Inside the house",ref:"living",desc:"Garden light passes through the open sliders and across the dining table toward the kitchen court.",eye:[5.39,22.79,1.47],at:[5.20,30.79,.945],fov:38.2},
  {n:"Main suite",group:"Inside the house",ref:"main",desc:"The main bedroom opens to a separate dressing area and attached bath.",eye:[10.71,35.32,1.53],at:[8.94,37.22,1.22],fov:66},
  {n:"Bedroom 2",group:"Inside the house",ref:"guest2",desc:"A wardrobe and seated makeup counter share the wall beside the guest bed.",eye:[8.77,29.74,1.52],at:[10.68,27.76,1.25],fov:68},
  {n:"Bedroom 3",group:"Inside the house",ref:"guest3",desc:"A second guest room pairs timber joinery with slate-grey linen.",eye:[8.86,32.81,1.51],at:[11.39,32.03,1.32],fov:66},
  {n:"Dining & kitchen",group:"Inside the house",ref:"kitchen",desc:"A brick dining wall meets graphite cabinetry and a timber breakfast ledge.",eye:[7.86,31.35,1.55],at:[4.74,33.88,1.52],fov:63},
  {n:"Rear patio",group:"Garden rooms",ref:"rear",desc:"A small planted terrace opens from the garden passage beside the kitchen.",eye:[7.84,39.18,1.51],at:[5.66,39.60,1.34],fov:64},
  {n:"Rooftop BBQ",group:"Open roof terrace",ref:"bbq",desc:"An open timber pergola shades the dining table above the garden.",eye:[12.91,28.93,5.09],at:[10.50,24.60,4.45],fov:68}
];
// Waypoints on the guided paths. Positions and targets share the same metre coordinates as the rooms.
FT.paths = [
  [[[8.6,8,39],[8.6,22,0]],[[10.8,-6,23],[8.4,22,1]],[[13.8,-6,7],[10,20,1.8]]],
  [],
  // Follow the right-hand paving before turning across the front steps.
  [[[15.22,9.9,1.52],[8.70,23.56,2.01]],[[15.02,16.9,1.60],[9.60,23.50,1.90]],
   [[14.44,20.46,1.62],[10.23,23.45,1.62]],[[12.67,21.49,1.68],[9.04,23.11,1.62]],
   [[10.72,21.88,1.74],[7.65,22.85,1.59]],[[9.62,22.46,1.76],[6.46,22.40,1.56]],
   [[7.82,22.68,1.73],[5.31,20.95,1.47]],[[6.25,22.90,1.67],[6.60,17.24,1.55]]],
  [[[5.27,22.15,1.62],[6.35,23.57,1.49]],[[6.42,22.42,1.65],[6.44,24.88,1.45]],[[6.55,23.86,1.63],[6.06,27.32,1.36]]],
  [[[5.47,24.26,1.60],[7.43,25.35,1.45]],[[7.82,24.35,1.65],[7.88,28.39,1.45]],[[7.92,26.27,1.63],[7.96,30.24,1.44]],[[7.85,28.00,1.62],[7.94,32.68,1.42]],[[8.11,32.33,1.62],[8.07,35.80,1.46]],[[8.13,35.19,1.62],[9.36,35.45,1.38]],[[9.34,35.26,1.57],[10.26,36.08,1.23]]],
  [[[9.40,35.25,1.60],[8.12,35.2,1.46]],[[8.17,35.19,1.62],[8.1,34.2,1.4]],[[8.12,34.64,1.62],[8.01,30.32,1.40]],[[7.92,28.55,1.62],[10.10,28.60,1.37]],[[8.78,28.62,1.64],[10.66,28.14,1.35]],[[8.86,29.15,1.54],[10.64,27.91,1.31]]],
  [[[8.84,29.13,1.57],[8.70,28.61,1.40]],[[8.65,28.59,1.68],[7.94,30,1.40]],[[7.96,28.54,1.67],[7.97,31.88,1.42]],[[7.96,31.97,1.65],[9.5,32.1,1.38]],[[8.76,31.97,1.65],[10.66,31.18,1.33]],[[8.89,32.89,1.61],[10.58,31.34,1.28]],[[9.12,33.63,1.63],[10.65,31.25,1.29]]],
  [[[8.70,31.96,1.68],[7.84,32.18,1.42]],[[8.02,31.96,1.64],[5.48,33.91,1.3]]],
  [[[7.78,32.85,1.64],[7.85,34.52,1.40]],[[7.86,33.70,1.64],[7.45,34.93,1.43]],[[7.77,34.40,1.64],[7.11,35.86,1.42]],[[7.27,34.71,1.64],[6.95,36.38,1.43]],[[6.96,35.57,1.65],[6.85,38.51,1.46]],[[6.90,38.83,1.66],[5.64,40.31,1.37]]],
  [[[8.25,39.83,1.78],[13.55,38.7,1.8]],[[13.82,39.82,1.75],[13.94,36.94,2.4]],[[14.15,38.0,1.95],[14.15,33.3,4.6]],[[14.15,33.05,5.05],[12.35,30.0,4.35]],[[12.84,32.5,5.12],[11.84,27,4.42]]]
];
FT.details=[
 {n:"Family lounge",ref:"lounge",parent:4,"eye":[10.8, 24.01, 1.38],"at":[9.53, 25.36, 1.19],"fov":65,desc:"A sheltered seating nook beside the bedroom passage."},
 {n:"Walk-in dressing",ref:"dressing",parent:5,eye:[11.36,35.83,1.59],at:[12.96,35.74,1.46],desc:"Timber-lined storage and a seated mirror counter off the main bedroom."},
 {n:"Main ensuite",ref:"mainbath",parent:5,eye:[11.45,36.91,1.66],at:[12.47,38.01,1.34],desc:"A private shower room with a timber vanity and soft grey finishes."},
 {n:"Bedroom 2 ensuite",ref:"bath2",parent:6,eye:[11.62, 29.7, 1.46],at:[13.14, 29.64, 1.4],fov:76,desc:"A compact attached shower room for the first guest bedroom."},
 {n:"Bedroom 3 ensuite",ref:"bath3",parent:7,eye:[12.9, 32.65, 1.5],at:[12.52, 34.64, 1.33],fov:64,desc:"The second guest bathroom uses graphite and warm timber."},
 {n:"Powder room",ref:"powder",parent:4,eye:[11.28,23.98,1.6],at:[12.35,25.11,1.02],desc:"A compact guest WC with a timber vanity near the entrance."},
 {n:"Pantry and store",ref:"pantry",parent:8,"eye":[4.96, 35.43, 1.46],"at":[3.3, 35.15, 1.29],"fov":65,desc:"Shelving beside the kitchen keeps food and cookware close to the worktop."},
 {n:"Utility and laundry",ref:"utility",parent:8,"eye":[4.44, 36.48, 1.4],"at":[4.4, 38.0, 1.32],"fov":65,desc:"A side-lit service room with a washer, folding counter and utility sink."}
];

FT.details.push({"n": "Front garden", "ref": "frontGarden", "parent": 2, "eye": [7.26, 13.26, 1.52], "at": [7.36, 23.44, 1.67], "desc": "The garden elevation across planted boulders and a sweep of lawn."});
FT.details.push({"n": "Entrance porch", "ref": "porch", "parent": 3, "eye": [10.72, 20.14, 1.59], "at": [7.9, 23.48, 1.47], "desc": "The teak-lined shelter where the driveway meets the front door."});
FT.details.push({"n": "Two-car carport", "ref": "carport", "parent": 2, "eye": [16.59, 23.65, 1.67], "at": [15.52, 29.66, 1.21], "desc": "Two tandem parking positions at the far end of the driveway."});
FT.details.push({"n": "Dining area", "ref": "dining", "parent": 8, "eye":[7.81, 29.59, 1.44], "at":[4.78, 29.82, 1.36],"fov":54, "desc": "The six-seat timber table looks through the sliders into the side garden."});
FT.details.push({"n": "Side garden", "ref": "sideGarden", "parent": 9, "eye": [1.81, 27.35, 1.57], "at": [1.48, 36.38, 1.1], "desc": "Fern-lined stepping stones follow the family-side planted fence."});
FT.details.push({"n": "Rear garden", "ref": "rearGarden", "parent": 9, "eye": [7.64, 41.61, 1.71], "at": [4.45, 39.42, 1.24], "desc": "The smaller garden beyond the back patio."});
FT.details.push({"n": "Terrace stair", "ref": "stair", "parent": 10, "eye": [14.20, 41.02, 1.57], "at": [14.08, 34.92, 2.10], "desc": "The external stair connects the rear garden and open terrace."});
FT.details.push({"n": "Rooftop lounge", "ref": "roofLounge", "parent": 10, "eye": [11.88, 26.72, 4.99], "at": [9.55, 28.48, 4.40], "desc": "A low timber lounge just beyond the shared dining pergola."});
