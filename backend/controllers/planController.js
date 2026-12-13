
const Plan = require("../models/Plan");
const Membership = require("../models/Membership");

// 1. GET ALL PLANS
const getPlans = async (req, res) => {
    try {
        const plans = await Plan.find();

        return res.status(200).json(plans);

    } catch (error) {
        return res.status(500).json({
            detail: "Failed to fetch plans"
        });
    }
};


// 2. CREATE A NEW PLAN
const createPlan = async (req, res) => {
    try {
        const { name, duration_months, price, description } = req.body;

        if (
            !name ||
            duration_months === undefined ||
            price === undefined ||
            !description
        ) {
            return res.status(422).json({
                detail: "All plan fields are required"
            });
        }

        const plan = await Plan.create({
            name,
            duration_months,
            price,
            description
        });

        return res.status(201).json(plan);

    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(422).json({
                detail: error.message
            });
        }

        return res.status(500).json({
            detail: "Failed to create plan"
        });
    }
};


// 3. UPDATE AN EXISTING PLAN
const updatePlan = async (req, res) => {
    try {
        const { plan_id } = req.params;
        const { name, duration_months, price, description } = req.body;

        if (
            !name ||
            duration_months === undefined ||
            price === undefined ||
            !description
        ) {
            return res.status(422).json({
                detail: "All plan fields are required"
            });
        }

        const plan = await Plan.findByIdAndUpdate(
            plan_id,
            {
                name,
                duration_months,
                price,
                description
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!plan) {
            return res.status(404).json({
                detail: "Plan not found"
            });
        }

        return res.status(200).json(plan);

    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(422).json({
                detail: error.message
            });
        }

        return res.status(500).json({
            detail: "Failed to update plan"
        });
    }
};


// 4. DELETE A PLAN
const deletePlan = async (req, res) => {
    try {
        const { plan_id } = req.params;

        const activeMembership = await Membership.findOne({
            plan_id,
            is_active: true,
            end_date: { $gte: new Date() }
        });

        if (activeMembership) {
            return res.status(409).json({
                detail: "Cannot delete a plan used by an active membership"
            });
        }

        const plan = await Plan.findByIdAndDelete(plan_id);

        if (!plan) {
            return res.status(404).json({
                detail: "Plan not found"
            });
        }

        return res.status(204).send();

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(422).json({
                detail: "Invalid plan ID"
            });
        }

        return res.status(500).json({
            detail: "Failed to delete plan"
        });
    }
};


module.exports = {
    getPlans,
    createPlan,
    updatePlan,
    deletePlan
};
