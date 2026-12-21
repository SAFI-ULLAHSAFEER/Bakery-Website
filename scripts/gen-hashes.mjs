import bcrypt from "bcryptjs";
const owner = await bcrypt.hash("Owner#2026", 10);
const staff = await bcrypt.hash("Staff#2026", 10);
console.log("OWNER_HASH=" + owner);
console.log("STAFF_HASH=" + staff);
