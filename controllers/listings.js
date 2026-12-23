const Listing = require('../models/listing');

let index = async (req,res) => {
    const foundListing = await Listing.find()
    console.log(foundListing)
    res.render('listings/index.ejs', {listings: foundListing})

}

const showNewForm = (req,res) => {
    res.render('listings/new.ejs')
}

const create = async (req,res) =>{
    if (req.body.image === '') {
        delete req.body.image
    }
    
    req.body.owner = req.session.user._id
    console.log(req.body)

    const newListing = await Listing.create(req.body)
    console.log(newListing)
    res.redirect('/listings')

}

const show = async (req,res) => {
    console.log(req.params.listingId)
    const foundListing = await Listing.findById(req.params.listingId).populate('owner', 'username').populate('questions.author', 'username')
    if (!foundListing) {
        return res.render('error.ejs', {message: 'Listing not found.'})
    }

    let userHasFavorited = false

    if (req.session.user){
    userHasFavorited = foundListing.favoritedByUsers.includes(req.session.user._id)
}

    res.render('listings/show.ejs', {
    listing: foundListing,
    userHasFavorited: userHasFavorited
})

}

const edit = async (req,res)=> {
const foundListing = await Listing.findById(req.params.listingId)
if (!foundListing.owner.equals(req.session.user._id)){
    return res.render('error.ejs' , {message: 'Only the owner can do this.'})
}

    res.render('listings/edit.ejs', {listing: foundListing})
}

const update = async (req, res) => {
    const foundListing = await Listing.findById(req.params.listingId)
    if (!foundListing) {
        return res.render('error.ejs', { message: 'Listing not found.' })
    }
    if (!foundListing.owner.equals(req.session.user._id)) {
        return res.render('error.ejs', { message: 'Only the owner can do this.' })
    }

    await Listing.findByIdAndUpdate(req.params.listingId, listingData)
    res.redirect(`/listings/${req.params.listingId}`)
}

const deleteListing = async (req, res) => {
    const foundListing = await Listing.findById(req.params.listingId)
    if (!foundListing) {
        return res.render('error.ejs', { message: 'Listing not found.' })
    }
    if (!foundListing.owner.equals(req.session.user._id)) {
        return res.render('error.ejs', { message: 'Only the owner can do this.' })
    }
    await Listing.findByIdAndDelete(req.params.listingId)
    res.redirect('/listings')
}

const favorite = async (req,res) => {
    const foundListing = await Listing.findById(req.params.listingId)
    if (!foundListing) {
        return res.render('error.ejs', { message: 'Listing not found.' })
    }
    foundListing.favoritedByUsers.addToSet(req.session.user._id)
    await foundListing.save()

        res.redirect (`/listings/${req.params.listingId}`)
}

const unfavorite = async (req, res) => {
    const foundListing = await Listing.findById(req.params.listingId)
    if (!foundListing) {
        return res.render('error.ejs', { message: 'Listing not found.' })
    }
    foundListing.favoritedByUsers.pull(req.session.user._id)
    await foundListing.save()

        res.redirect (`/listings/${req.params.listingId}`)
}



module.exports = {
    index,
    showNewForm,
    create,
    show,
    edit,
    update,
    deleteListing,
    favorite,
    unfavorite,
}