const restaurantImages: Record<string, string> = {
  c1:"more-2", c2:"more-3", c3:"more-4", c4:"more-5", c5:"more-6", c6:"more-7",
  c7:"more-8", c8:"more-9", c9:"more-10", kieliszki:"more-14", "belvedere-food":"more-15",
  "wieniawa-food":"rooms-1",
  t1:"more-11", t2:"more-12", t3:"more-13", d1:"decor-0", d2:"decor-1",
};
const venueImages = [0,1,2,3,4,11,5,6,7,8,9,10].map(i=>"venues-"+i).concat("rooms-0");
const newVenueImages = ["venues-12","venues-13","venues-14","venues-15","more-0","more-1"];

export function vendorImage(id: string): string | undefined {
  if (restaurantImages[id]) return restaurantImages[id];
  const [family,a,,,studio] = id.split("-");
  if (family==="menu") {
    const cuisine=Number(a), index=Number(studio);
    if(cuisine<3)return "food-"+(cuisine*4+index);
    return "rooms-"+((cuisine-3)*3+index+2);
  }
  if (family==="krakow") return id;
  if (family==="activity") return "activities-"+a;
  if (family==="decor") return "decor-"+(Number(a)+2);
  if (family==="warsaw") return newVenueImages[Number(a)];
  if (id.startsWith("catalog")) return venueImages[Number(id.slice(7))];
  return undefined;
}
