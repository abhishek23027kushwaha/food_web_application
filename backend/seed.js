import dotenv from "dotenv";
dotenv.config();

import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
import { v2 as cloudinary } from "cloudinary";
import connectDb from "./config/db.js";
import User from "./models/user.model.js";
import Shop from "./models/shop.model.js";
import Item from "./models/item.model.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const assetsDir = path.resolve(__dirname, "../frontend/src/assets");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadAsset = async (filename) => {
  const filePath = path.join(assetsDir, filename);
  const result = await cloudinary.uploader.upload(filePath, {
    folder: "yumzo_seed",
  });
  return result.secure_url;
};

const seedData = async () => {
  await connectDb();

  // Upload category food assets from frontend/src/assets
  const images = {
    snacks: await uploadAsset("image1.jpg"),
    mainCourse: await uploadAsset("image2.webp"),
    desserts: await uploadAsset("image3.jpg"),
    pizza: await uploadAsset("image4.avif"),
    burgers: await uploadAsset("image5.jpg"),
    sandwiches: await uploadAsset("image6.jpg"),
    southIndian: await uploadAsset("image7.jpg"),
    northIndian: await uploadAsset("image8.avif"),
    chinese: await uploadAsset("image9.jpg"),
    fastFood: await uploadAsset("image10.avif"),
  };

  const dummyShops = [
    {
      ownerName: "Rohan Sharma",
      ownerEmail: "rohan.southspice@yumzo.demo",
      ownerMobile: "9876543210",
      shopName: "South Spice Express",
      shopImage: images.southIndian,
      city: "Bilaspur",
      state: "Chhattisgarh",
      address: "Link Road, Near Magneto Mall, Bilaspur 495001",
      items: [
        {
          name: "Masala Dosa",
          category: "South Indian",
          price: 110,
          foodType: "veg",
          image: images.southIndian,
          rating: { average: 4.6, count: 64 },
        },
        {
          name: "Idli Sambar (4 Pcs)",
          category: "South Indian",
          price: 80,
          foodType: "veg",
          image: images.southIndian,
          rating: { average: 4.4, count: 42 },
        },
        {
          name: "Medu Vada Combo",
          category: "South Indian",
          price: 90,
          foodType: "veg",
          image: images.snacks,
          rating: { average: 4.3, count: 31 },
        },
        {
          name: "Paneer Uttapam",
          category: "South Indian",
          price: 130,
          foodType: "veg",
          image: images.southIndian,
          rating: { average: 4.5, count: 27 },
        },
      ],
    },
    {
      ownerName: "Karan Verma",
      ownerEmail: "karan.burgerhub@yumzo.demo",
      ownerMobile: "9876543211",
      shopName: "Burger & Pizza Hub",
      shopImage: images.pizza,
      city: "Bilaspur",
      state: "Chhattisgarh",
      address: "Vyapar Vihar Main Road, Bilaspur 495001",
      items: [
        {
          name: "Margherita Cheese Pizza",
          category: "Pizza",
          price: 199,
          foodType: "veg",
          image: images.pizza,
          rating: { average: 4.7, count: 85 },
        },
        {
          name: "Farmhouse Loaded Pizza",
          category: "Pizza",
          price: 279,
          foodType: "veg",
          image: images.pizza,
          rating: { average: 4.5, count: 53 },
        },
        {
          name: "Crispy Veg Burger",
          category: "Burgers",
          price: 99,
          foodType: "veg",
          image: images.burgers,
          rating: { average: 4.4, count: 48 },
        },
        {
          name: "Double Cheese Chicken Burger",
          category: "Burgers",
          price: 159,
          foodType: "non veg",
          image: images.burgers,
          rating: { average: 4.6, count: 39 },
        },
        {
          name: "Peri Peri Fries & Nuggets",
          category: "Fast Food",
          price: 120,
          foodType: "veg",
          image: images.fastFood,
          rating: { average: 4.3, count: 29 },
        },
      ],
    },
    {
      ownerName: "Priya Patel",
      ownerEmail: "priya.spicegarden@yumzo.demo",
      ownerMobile: "9876543212",
      shopName: "Spice Garden Kitchen",
      shopImage: images.northIndian,
      city: "Bilaspur",
      state: "Chhattisgarh",
      address: "Nehru Nagar, Civil Lines, Bilaspur 495001",
      items: [
        {
          name: "Paneer Butter Masala Thali",
          category: "North Indian",
          price: 220,
          foodType: "veg",
          image: images.northIndian,
          rating: { average: 4.8, count: 92 },
        },
        {
          name: "Veg Biryani Bowl",
          category: "Main Course",
          price: 180,
          foodType: "veg",
          image: images.mainCourse,
          rating: { average: 4.5, count: 47 },
        },
        {
          name: "Veg Manchurian & Noodles",
          category: "Chinese",
          price: 160,
          foodType: "veg",
          image: images.chinese,
          rating: { average: 4.4, count: 36 },
        },
        {
          name: "Grilled Cheese Sandwich",
          category: "Sandwiches",
          price: 95,
          foodType: "veg",
          image: images.sandwiches,
          rating: { average: 4.5, count: 44 },
        },
        {
          name: "Saffron Rasmalai (2 Pcs)",
          category: "Desserts",
          price: 75,
          foodType: "veg",
          image: images.desserts,
          rating: { average: 4.7, count: 58 },
        },
      ],
    },
  ];

  const hashedPassword = await bcrypt.hash("Demo@1234", 10);

  for (const entry of dummyShops) {
    let owner = await User.findOne({ email: entry.ownerEmail });
    if (!owner) {
      owner = await User.create({
        fullName: entry.ownerName,
        email: entry.ownerEmail,
        password: hashedPassword,
        mobile: entry.ownerMobile,
        role: "owner",
      });
    }

    let shop = await Shop.findOne({ owner: owner._id });
    if (!shop) {
      shop = await Shop.create({
        name: entry.shopName,
        image: entry.shopImage,
        owner: owner._id,
        city: entry.city,
        state: entry.state,
        address: entry.address,
        items: [],
      });
    }

    const existingItems = await Item.find({ shop: shop._id });
    if (existingItems.length === 0) {
      const createdItems = await Item.insertMany(
        entry.items.map((item) => ({
          ...item,
          shop: shop._id,
        }))
      );
      shop.items = createdItems.map((i) => i._id);
      await shop.save();
      console.log(`Seeded shop "${shop.name}" with ${createdItems.length} items.`);
    } else {
      console.log(`Shop "${shop.name}" already has ${existingItems.length} items, skipping.`);
    }
  }

  console.log("Dummy seed completed!");
  process.exit(0);
};

seedData().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});

