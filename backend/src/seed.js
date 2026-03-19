require("dotenv").config();
const { connectToDatabase } = require("./config/db");
const Client = require("./models/Client");
const Category = require("./models/Category");
const Book = require("./models/Book");
const Order = require("./models/Order");

async function seed() {
  await connectToDatabase();

  await Promise.all([
    Client.deleteMany({}),
    Category.deleteMany({}),
    Book.deleteMany({}),
    Order.deleteMany({}),
  ]);

  const hashedPassword = await Client.hashPassword("Admin123!");
  const hashedClientPassword = await Client.hashPassword("Client123!");

  const clients = await Client.insertMany([
    {
      fName: "Admin",
      lName: "User",
      email: "admin@bookstore.local",
      address: "HQ Building, 1 Admin Plaza",
      tel: "+213-555-0101",
      password: hashedPassword,
      role: "admin",
    },
    {
      fName: "Client",
      lName: "User",
      email: "client@bookstore.local",
      address: "42 Market Ave",
      tel: "+213-555-0102",
      password: hashedClientPassword,
      role: "client",
    },
    {
      fName: "Sara",
      lName: "Khiat",
      email: "sara@example.com",
      address: "18 Main St",
      tel: "+213-555-0103",
      password: hashedClientPassword,
      role: "client",
    },
  ]);

  const categories = await Category.insertMany([
    { name: "Fiction" },
    { name: "Technology" },
    { name: "History" },
  ]);

  const books = await Book.insertMany([
    {
      title: "The Silent Shore",
      author: "Lina Haddad",
      price: 19.9,
      publishedAt: new Date("2022-03-14"),
      category: categories[0]._id,
      coverImage:
        "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80",
    },
    {
      title: "Node.js In Practice",
      author: "Samir Benali",
      price: 32.5,
      publishedAt: new Date("2024-06-01"),
      category: categories[1]._id,
      coverImage:
        "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=900&q=80",
    },
    {
      title: "World Civilizations",
      author: "Nadia Boudia",
      price: 26,
      publishedAt: new Date("2021-09-09"),
      category: categories[2]._id,
      coverImage:
        "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=900&q=80",
    },
  ]);

  await Order.create({
    client: clients[0]._id,
    status: "CONFIRMED",
    orderDate: new Date("2026-03-01"),
    items: [
      { book: books[0]._id, quantity: 1 },
      { book: books[1]._id, quantity: 1 },
    ],
    total: 52.4,
  });

  console.log("Database seeded");
  process.exit(0);
}

seed().catch((error) => {
  console.error("Seed failed:", error.message);
  process.exit(1);
});
