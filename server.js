const express = require('express')
const dotenv = require('dotenv')
dotenv.config()

const mongoose = require('mongoose')
const morgan = require('morgan')
const methodOverride = require('method-override')
const Plant = require('./models/plant.js')

const app = express()

mongoose.connect(process.env.MONGODB_URI).catch((error) => {
  console.log('MongoDB connection error:', error.message)
})

mongoose.connection.on('connected', () => {
  console.log(`Connected to MongoDB ${mongoose.connection.name}`)
})

app.use(morgan('dev'))
app.use(express.urlencoded({ extended: false }))
app.use(methodOverride('_method'))
app.use(express.static('public'))

app.get('/', (req, res) => {
  res.render('home.ejs')
})

app.get('/plants', async (req, res) => {
  const allPlants = await Plant.find({})
  res.render('plants/index.ejs', { plants: allPlants })
})

app.get('/plants/new', (req, res) => {
  res.render('plants/new.ejs')
})

app.post('/plants', async (req, res) => {
  req.body.isWatered = req.body.isWatered === 'on'
  await Plant.create(req.body)
  res.redirect('/plants')
})

app.get('/plants/:id', async (req, res) => {
  const foundPlant = await Plant.findById(req.params.id)
  res.render('plants/show.ejs', { plant: foundPlant })
})


app.get('/plants/:id/edit', async (req, res) => {
  const foundPlant = await Plant.findById(req.params.id)
  res.render('plants/edit.ejs', { plant: foundPlant })
})

app.put('/plants/:id', async (req, res) => {
  req.body.isWatered = req.body.isWatered === 'on'
  await Plant.findByIdAndUpdate(req.params.id, req.body)
  res.redirect(`/plants/${req.params.id}`)
})

app.delete('/plants/:id', async (req, res) => {
  await Plant.findByIdAndDelete(req.params.id)
  res.redirect('/plants')
})

app.listen(3000, () => {
  console.log('Listening on port 3000')
})