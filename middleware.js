const Listing = require("./models/listing");
const Review = require("./models/review.js");
const ExpressError = require("./utils/ExpressError.js");
const { listingSchema, reviewSchema } = require("./schema.js");

module.exports.isLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {

        // If it's a DELETE request (review delete)
        if (req.method === "DELETE") {
            req.session.redirectUrl = `/listings/${req.params.id}`;
        }

        // If it's a GET request
        else if (req.method === "GET") {
            req.session.redirectUrl = req.originalUrl;
        }

        req.flash("error", "You must be logged in first!");
        return res.redirect("/login");
    }
    next();
};

module.exports.saveRedirectUrl = (req, res, next) => {
    if (req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
};

module.exports.isOwner = async (req, res, next) => {

    let { id } = req.params;
    let listing = await Listing.findById(id);

    if (!listing.owner._id.equals(res.locals.currUser._id)) {
        req.flash("error", "Only the creator can make changes...!");
        return res.redirect(`/listings/${id}`);

    }
    next();
};

module.exports.validateListing = (req, res, next) => {
    const { error } = listingSchema.validate(req.body);
    if (error) {

        let errMsg = error.details.map((el) => el.message).join(",");
        const msg = error.details.map(el => el.message).join(", ");
        throw new ExpressError(400, errMsg);
    }
    next();
};


module.exports.validateReview = (req, res, next) => {
    const { error } = reviewSchema.validate(req.body);
    if (error) {

        let errMsg = error.details.map((el) => el.message).join(",");
        const msg = error.details.map(el => el.message).join(", ");
        throw new ExpressError(400, errMsg);
    }
    next();
};


module.exports.isReviewAuthor = async (req, res, next) => {

    let {id, reviewId } = req.params;
    let review = await Review.findById(reviewId);

    if (! review.author.equals(res.locals.currUser._id)) {
        req.flash("error", "Only the creator can delete !");
        return res.redirect(`/listings/${id}`);

    }
    next();
};