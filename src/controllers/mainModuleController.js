const express = require('express')
const mainModuleRouter = express.Router();

const { authenticate } = require('../controllers/authController')

const Subject = require('../models/subjectModel');
const Homework = require('../models/homeworkModel');
const { z } = require('zod');
const User = require('../models/userModel');

const subjectSchema = z.object({
    name: z.string().min(1, "The name of your subject should consist of atleast one character.").max(16, "Your subject name shouldn't exceed 16 characters."),
    color: z.string().regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Please enter a valid hex color."),
    teacher: z.string().min(1, "The name of your teacher should consist of atleast one character.").max(16, "Your teachers name shouldn't exceed 16 characters.").optional().or(z.literal("")),
})

const subjectEditSchema = z.object({
    subjectId: z.string().max(32, "Like genuinly what are you even trying"),
    name: z.string().min(1, "The name of your subject should consist of atleast one character.").max(16, "Your subject name shouldn't exceed 16 characters."),
    color: z.string().regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Please enter a valid hex color."),
    teacher: z.string().min(1, "The name of your teacher should consist of atleast one character.").max(16, "Your teachers name shouldn't exceed 16 characters.").optional().or(z.literal("")),
})

const subjectDeleteSchema = z.object({
    subjectId: z.string().max(32, "Like genuinly what are you even trying"),
});

const homeworkSchema = z.object({
    title: z.string().min(1, "Please give your homework a title.").max(32, "The title of your homework should not exceed 32 characters."),
    subjectId: z.string().max(32, "Like genuinly what are you even trying"),
    dueDate: z.iso.datetime({ local: true, precision: -1 }),
    description: z.string().max(1024, "Your description should not exceed 1024 characters.")
})

const homeworkEditSchema = z.object({
    homeworkId: z.string().max(32, "Like genuinly what are you even trying"),
    title: z.string().min(1, "Please give your homework a title.").max(32, "The title of your homework should not exceed 32 characters."),
    subjectId: z.string().max(32, "Like genuinly what are you even trying"),
    dueDate: z.iso.datetime({ local: true, precision: -1 }),
    description: z.string().max(1024, "Your description should not exceed 1024 characters.")
})

const homeworkDeleteSchema = z.object({
    homeworkId: z.string().max(32, "Like genuinly what are you even trying"),
});

const timeSchema = z.string()
    .trim()
    .regex(
        /^([01]\d|2[0-3]):[0-5]\d$/,
        "Invalid time format."
    );

const subjectCellSchema = z.string()
    .trim()
    .refine(
        value => value === "" || /^[a-f\d]{24}$/i.test(value),
        "Invalid subject ID."
    ).or(z.literal(""));

const scheduleSchema = z.object({
    schedule: z.tuple([
        z.array(timeSchema),

        ...Array.from({ length: 5 }, () =>
            z.array(subjectCellSchema)
        )
    ])
});

mainModuleRouter.get('/subjects', authenticate, async (req, res) => {

    const subjects = await Subject.find({ userId: req.userId });
    if (subjects) {
        return res.status(200).json(subjects);
    } else {
        return res.status(400).json({error: "Failed fetching subjects from db"});
    };

})

mainModuleRouter.post('/subjects', authenticate, async (req, res) => {

    console.log(req.body);

    const parsed = subjectSchema.safeParse(req.body);

    if (!parsed.success) {
        return res.status(400).json({
            error: 'Validation failed',
            details: parsed.error.flatten().fieldErrors
        })
    }

    const { name, color, teacher } = parsed.data;

    try {
        const newSubjects = new Subject({
            userId: req.userId,
            name,
            color,
            teacher,
        })

        await newSubjects.save();

        return res.status(200).json({ state: "success" })
    } catch (err) {
        console.log("Error while adding subject:", err);
        res.status(500).json({ error: 'Internal server error' })
    }
})

mainModuleRouter.put('/subjects', authenticate, async (req, res) => {

    const parsed = subjectEditSchema.safeParse(req.body);

    if(!parsed.success) {
        return res.status(400).json({
            error: 'Validation failed',
            details: parsed.error.flatten().fieldErrors
        })
    }

    const { subjectId, name, color, teacher } = parsed.data;


    try {
        const subject = await Subject.findOne({ userId: req.userId, _id: subjectId });

        subject.name = name;
        subject.color = color;
        subject.teacher = teacher;

        await subject.save();

        return res.status(200).json({ state: "success" })
    } catch (err) {
        console.log("Error while editing subject:", err);
        res.status(500).json({ error: 'Internal server error' })
    }
})

mainModuleRouter.delete('/subjects', authenticate, async (req, res) => {

    const parsed = subjectDeleteSchema.safeParse(req.body);

    if(!parsed.success) {
        return res.status(400).json({
            error: 'Validation failed',
            details: parsed.error.flatten().fieldErrors,
        })

    }

    const { subjectId } = parsed.data;

    try {

        await Subject.findOneAndDelete({ userId: req.userId, _id: subjectId });
        return res.status(200).json({ state: 'success' });

    } catch (err) {
        console.log('Error while deleting subjct:', err)
        res.status(500).json({ error: 'Internal server error' })
    }


})

// SCHEDULE

mainModuleRouter.get('/schedule', authenticate, async (req, res) => {

    try {
        const user = await User.findById(req.userId);

        if(user) {
            res.status(200).json(user.schedule);
        } else {
            res.status(500).json({ error: 'Something went wrong'});
        }
    } catch (err) {
        console.log("Error while fetching schedule:", err);
        res.status(500).json({ error: 'Internal server error'});
    }
})

mainModuleRouter.post('/schedule', authenticate, async (req, res) => {
    
    const parsed = scheduleSchema.safeParse(req.body);

    if (!parsed.success) {
        return res.status(400).json({
            error: 'Validation failed',
            details: parsed.error.flatten().fieldErrors,
        })
    }


    const { schedule } = parsed.data;

    try {

        const user = await User.findById(req.userId);
        user.schedule = schedule;
        await user.save();

        res.status(200).json({ state: 'success'})

    } catch (err) {
        res.status(500).json({ error: 'Internal server error' })
        console.log("Error while saving schedule:", err)
    }

})

mainModuleRouter.get('/homeworks', authenticate, async (req, res) => {
    
    try {

        const homework = await Homework.find({ userId: req.userId });
        return res.status(200).json(homework);

    } catch (err) {

        console.log("Err while fetching homeworks:", err);
        return res.status(500).json({ error: "Internal server error" });

    }

})

mainModuleRouter.post('/homeworks', authenticate, async (req, res) => {

    const parsed = homeworkSchema.safeParse(req.body);
    
    if (!parsed.success) {
        return res.status(400).json({
            error: 'Validation failed',
            details: parsed.error.flatten().fieldErrors,
        })
    }

    const { title, subjectId, dueDate, description } = parsed.data;

    try {

        const newHomework = new Homework({
            userId: req.userId,
            title,
            subjectId,
            dueDate,
            description,
        })

        await newHomework.save();

        return res.status(200).json({ state: "success" })


    } catch (err) {
        
        console.log("Error while saving new homework:", err);
        return res.status(500).json({ error: "Internal server error" }) 

    }
})

mainModuleRouter.put('/homeworks', authenticate, async (req, res) => {

    const parsed = homeworkEditSchema.safeParse(req.body);

    if (!parsed.success) {
        return res.status(400).json({
            error: 'Validation failed',
            details: parsed.error.flatten().fieldErrors,
        })
    }

    const { homeworkId, title, subjectId, dueDate, description } = parsed.data;

    try {

        const homework = await Homework.findOne({ userId: req.userId, _id: homeworkId });

        if (homework) {

            homework.title = title;
            homework.subjectId = subjectId;
            homework.dueDate = dueDate;
            homework.description = description;

            await homework.save();

            return res.status(200).json({ state: 'success' })

        } else {
            return res.status(400).json({ error: "Homework does not exist"});
        }

    } catch (err) {

        console.log("Error while editing homework:", err);
        return res.status(500).json({ error: "Internal server error"})

    }

})

mainModuleRouter.delete('/homeworks', authenticate, async (req, res) => {

    const parsed = homeworkDeleteSchema.safeParse(req.body);
    
    if (!parsed.success) {
        return res.status(400).json({
            error: 'Validation failed',
            details: parsed.error.flatten().fieldErrors,
        })
    }

    const { homeworkId } = parsed.data;

    try {

        await Homework.findByIdAndDelete(homeworkId);
        res.status(200).json({ state: "success" })

    } catch (err) {

        console.log("Error while deleting homework:", err);
        return res.status(500).json({ error: "Internal server error" })

    }

})

module.exports = mainModuleRouter;