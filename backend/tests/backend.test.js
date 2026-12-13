const express = require("express");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const request = require("supertest");

jest.mock("../models/User", () => ({
    find: jest.fn(),
    findById: jest.fn(),
    findOne: jest.fn()
}));

jest.mock("../models/Plan", () => ({
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndDelete: jest.fn()
}));

jest.mock("../models/Membership", () => ({
    create: jest.fn(),
    countDocuments: jest.fn(),
    find: jest.fn(),
    findById: jest.fn(),
    findOne: jest.fn(),
    findOneAndUpdate: jest.fn(),
    updateMany: jest.fn()
}));

jest.mock("../models/Attendance", () => ({
    create: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    countDocuments: jest.fn(),
    aggregate: jest.fn()
}));

jest.mock("../models/TrainerChangeRequest", () => ({
    create: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn()
}));

const User = require("../models/User");
const Plan = require("../models/Plan");
const Membership = require("../models/Membership");
const Attendance = require("../models/Attendance");
const TrainerChangeRequest = require("../models/TrainerChangeRequest");
const { protect, authorize } = require("../middleware/authMiddleware");
const authRoutes = require("../routes/authRoutes");
const membershipRoutes = require("../routes/membershipRoutes");
const attendanceRoutes = require("../routes/attendanceRoutes");
const trainerRoutes = require("../routes/trainerRoutes");
const trainerChangeRoutes = require("../routes/trainerChangeRoutes");
const adminRoutes = require("../routes/adminRoutes");
const planRoutes = require("../routes/planRoutes");
const { getGymDateString } = require("../controllers/attendanceController");

const ids = {
    member: new mongoose.Types.ObjectId(),
    admin: new mongoose.Types.ObjectId(),
    trainer: new mongoose.Types.ObjectId(),
    otherTrainer: new mongoose.Types.ObjectId(),
    plan: new mongoose.Types.ObjectId(),
    membership: new mongoose.Types.ObjectId(),
    request: new mongoose.Types.ObjectId()
};

let authenticatedUser;

const javascriptFiles = directory => fs.readdirSync(directory, {
    withFileTypes: true
}).flatMap(entry => {
    const entryPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
        return javascriptFiles(entryPath);
    }

    return entry.isFile() && entry.name.endsWith(".js") ? [entryPath] : [];
});

const tokenFor = (role = "member", id = ids.member, expiresIn = "1h") =>
    jwt.sign({ id: id.toString(), role }, process.env.JWT_SECRET, { expiresIn });

const appFor = (basePath, routes) => {
    const app = express();
    app.use(express.json());
    app.use(basePath, routes);
    return app;
};

const queryResult = value => ({
    session: jest.fn().mockResolvedValue(value)
});

beforeEach(() => {
    process.env.JWT_SECRET = "test-secret-for-fitmanager";
    authenticatedUser = {
        _id: ids.member,
        role: "member",
        is_active: true
    };

    jest.clearAllMocks();

    User.findById.mockReturnValue({
        select: jest.fn().mockImplementation(async () => authenticatedUser)
    });
    User.findOne.mockResolvedValue({
        _id: ids.trainer,
        role: "trainer",
        is_active: true
    });
    User.find.mockReturnValue({
        select: jest.fn().mockImplementation(async () => [{
            _id: ids.trainer,
            name: "Coach",
            email: "private@example.test"
        }])
    });

    Plan.findById.mockResolvedValue({
        _id: ids.plan,
        duration_months: 1
    });
    Plan.find.mockResolvedValue([{ _id: ids.plan, name: "Monthly" }]);
    Plan.findByIdAndDelete.mockResolvedValue({ _id: ids.plan });

    Membership.updateMany.mockResolvedValue({ modifiedCount: 0 });
    Membership.findOne.mockResolvedValue(null);
    Membership.findOneAndUpdate.mockResolvedValue(null);
    Membership.create.mockResolvedValue({
        _id: ids.membership,
        member_id: ids.member,
        plan_id: ids.plan,
        trainer_id: ids.trainer,
        start_date: new Date("2026-01-01T00:00:00Z"),
        end_date: new Date("2026-02-01T00:00:00Z"),
        is_active: true
    });

    Attendance.findOne.mockResolvedValue(null);
    Attendance.find.mockResolvedValue([]);
    Attendance.countDocuments.mockResolvedValue(0);
    Attendance.aggregate.mockResolvedValue([]);
    TrainerChangeRequest.findOne.mockReturnValue(queryResult(null));
});

test("all backend JavaScript files pass Node syntax checks", () => {
    const backendRoot = path.resolve(__dirname, "..");
    const sourceFiles = [
        ...fs.readdirSync(backendRoot)
            .filter(file => file.endsWith(".js"))
            .map(file => path.join(backendRoot, file)),
        ...["config", "controllers", "middleware", "models", "routes", "tests"]
            .flatMap(directory => javascriptFiles(path.join(backendRoot, directory)))
    ];

    for (const sourceFile of sourceFiles) {
        expect(() => execFileSync(process.execPath, ["--check", sourceFile]))
            .not.toThrow();
    }
});

describe("JWT authorization", () => {
    const app = () => {
        const testApp = express();
        testApp.get(
            "/admin",
            protect,
            authorize("admin"),
            (req, res) => res.json({ role: req.user.role })
        );
        return testApp;
    };

    test("rejects missing and malformed tokens", async () => {
        await request(app()).get("/admin").expect(401);
        await request(app())
            .get("/admin")
            .set("Authorization", "Bearer")
            .expect(401);
    });

    describe("profile endpoints", () => {
        test("returns the authenticated user's safe profile", async () => {
            authenticatedUser = {
                _id: ids.member,
                name: "Member One",
                email: "member@example.test",
                role: "member",
                is_active: true,
                createdAt: new Date("2026-01-01T00:00:00.000Z")
            };

            const response = await request(appFor("/auth", authRoutes))
                .get("/auth/me")
                .set("Authorization", `Bearer ${tokenFor()}`)
                .expect(200);

            expect(response.body).toMatchObject({
                name: "Member One",
                email: "member@example.test",
                role: "member"
            });
            expect(response.body.password).toBeUndefined();
        });

        test("updates the authenticated user's name without returning private fields", async () => {
            const user = {
                _id: ids.member,
                name: "Old Name",
                email: "member@example.test",
                role: "member",
                is_active: true,
                save: jest.fn().mockResolvedValue(true)
            };
            User.findById.mockReturnValue({
                select: jest.fn().mockResolvedValue(user)
            });

            const response = await request(appFor("/auth", authRoutes))
                .patch("/auth/me")
                .set("Authorization", `Bearer ${tokenFor()}`)
                .send({ name: "New Name" })
                .expect(200);

            expect(user.name).toBe("New Name");
            expect(user.save).toHaveBeenCalled();
            expect(response.body).not.toHaveProperty("password");
        });

        test("changes the password only after verifying the current password", async () => {
            const user = {
                _id: ids.member,
                name: "Member One",
                email: "member@example.test",
                role: "member",
                is_active: true,
                password: await bcrypt.hash("current-password", 4),
                save: jest.fn().mockResolvedValue(true)
            };
            User.findById.mockReturnValue({
                select: jest.fn().mockResolvedValue(user)
            });

            const response = await request(appFor("/auth", authRoutes))
                .patch("/auth/me")
                .set("Authorization", `Bearer ${tokenFor()}`)
                .send({
                    current_password: "current-password",
                    new_password: "new-password-123"
                })
                .expect(200);

            expect(user.password).toBe("new-password-123");
            expect(user.save).toHaveBeenCalled();
            expect(response.body).not.toHaveProperty("password");
        });
    });

    test("rejects invalid and expired tokens", async () => {
        await request(app())
            .get("/admin")
            .set("Authorization", "Bearer invalid.token.value")
            .expect(401);

        await request(app())
            .get("/admin")
            .set("Authorization", `Bearer ${tokenFor("admin", ids.admin, "-1s")}`)
            .expect(401);
    });

    test("rejects deleted and deactivated users", async () => {
        authenticatedUser = null;
        await request(app())
            .get("/admin")
            .set("Authorization", `Bearer ${tokenFor("admin", ids.admin)}`)
            .expect(401);

        authenticatedUser = { _id: ids.admin, role: "admin", is_active: false };
        await request(app())
            .get("/admin")
            .set("Authorization", `Bearer ${tokenFor("admin", ids.admin)}`)
            .expect(401);
    });

    test("uses the current database role instead of the JWT role", async () => {
        authenticatedUser = { _id: ids.member, role: "member", is_active: true };

        await request(app())
            .get("/admin")
            .set("Authorization", `Bearer ${tokenFor("admin")}`)
            .expect(403);
    });
});

describe("membership authorization and renewal", () => {
    const app = () => appFor("/memberships", membershipRoutes);

    test("restricts membership creation to members", async () => {
        authenticatedUser = { _id: ids.trainer, role: "trainer", is_active: true };

        await request(app())
            .post("/memberships")
            .set("Authorization", `Bearer ${tokenFor("trainer", ids.trainer)}`)
            .send({ plan_id: ids.plan, trainer_id: ids.trainer })
            .expect(403);

        expect(Membership.create).not.toHaveBeenCalled();
    });

    test("rejects duplicate active membership creation", async () => {
        Membership.findOne.mockResolvedValue({ _id: ids.membership });

        await request(app())
            .post("/memberships")
            .set("Authorization", `Bearer ${tokenFor()}`)
            .send({ plan_id: ids.plan, trainer_id: ids.trainer })
            .expect(409);

        expect(Membership.create).not.toHaveBeenCalled();
    });

    test("binds a new membership to the authenticated member", async () => {
        await request(app())
            .post("/memberships")
            .set("Authorization", `Bearer ${tokenFor()}`)
            .send({
                member_id: ids.admin,
                plan_id: ids.plan,
                trainer_id: ids.trainer
            })
            .expect(201);

        expect(Membership.create).toHaveBeenCalledWith(
            expect.objectContaining({ member_id: ids.member.toString() })
        );
    });

    test("clamps renewal at the end of the target month", async () => {
        const membership = {
            _id: ids.membership,
            member_id: ids.member,
            plan_id: ids.plan,
            trainer_id: ids.trainer,
            start_date: new Date("2026-01-31T12:00:00.000Z"),
            end_date: new Date("2027-01-31T12:00:00.000Z"),
            is_active: true
        };
        const updatedMembership = {
            ...membership,
            end_date: new Date("2027-02-28T12:00:00.000Z")
        };

        Membership.findOne
            .mockResolvedValueOnce(membership)
            .mockResolvedValueOnce(null);
        Membership.findOneAndUpdate.mockResolvedValue(updatedMembership);

        const response = await request(app())
            .patch(`/memberships/${ids.membership}/renew`)
            .set("Authorization", `Bearer ${tokenFor()}`)
            .expect(200);

        expect(response.body.end_date).toBe("2027-02-28T12:00:00.000Z");
    });
});

describe("attendance authorization", () => {
    test("requires an active membership to read member attendance", async () => {
        const app = appFor("/attendance", attendanceRoutes);

        await request(app)
            .get("/attendance/my")
            .set("Authorization", `Bearer ${tokenFor()}`)
            .expect(403);

        expect(Attendance.find).not.toHaveBeenCalled();
    });

    test("uses the configured gym timezone for local attendance dates", () => {
        process.env.GYM_TIMEZONE = "America/Los_Angeles";

        expect(getGymDateString(new Date("2026-01-01T01:00:00.000Z")))
            .toBe("2025-12-31");
    });

    test("restricts check-in to members and rejects duplicate daily attendance", async () => {
        const app = appFor("/attendance", attendanceRoutes);

        authenticatedUser = { _id: ids.trainer, role: "trainer", is_active: true };
        await request(app)
            .post("/attendance")
            .set("Authorization", `Bearer ${tokenFor("trainer", ids.trainer)}`)
            .expect(403);

        authenticatedUser = { _id: ids.member, role: "member", is_active: true };
        Membership.findOne.mockReturnValue({
            sort: jest.fn().mockResolvedValue({
                _id: ids.membership,
                member_id: ids.member
            })
        });
        Attendance.findOne.mockResolvedValue({ _id: new mongoose.Types.ObjectId() });

        await request(app)
            .post("/attendance")
            .set("Authorization", `Bearer ${tokenFor()}`)
            .expect(409);
    });

    describe("trainer assignment authorization", () => {
        test("requires an admin to assign a trainer to a membership", async () => {
            const app = appFor("/admin", adminRoutes);
            authenticatedUser = { _id: ids.member, role: "member", is_active: true };

            await request(app)
                .patch(`/admin/memberships/${ids.membership}/assign`)
                .set("Authorization", `Bearer ${tokenFor()}`)
                .send({ trainer_id: ids.trainer })
                .expect(403);

            expect(Membership.findById).not.toHaveBeenCalled();
        });

        test("rejects assigning a trainer to an expired membership", async () => {
            const app = appFor("/admin", adminRoutes);
            authenticatedUser = { _id: ids.admin, role: "admin", is_active: true };
            Membership.findById.mockResolvedValue({
                is_active: true,
                end_date: new Date("2020-01-01T00:00:00.000Z")
            });

            await request(app)
                .patch(`/admin/memberships/${ids.membership}/assign`)
                .set("Authorization", `Bearer ${tokenFor("admin", ids.admin)}`)
                .send({ trainer_id: ids.trainer })
                .expect(409);

            expect(User.findOne).not.toHaveBeenCalled();
        });
    });

    test("restricts general attendance and reports to admins", async () => {
        const app = appFor("/attendance", attendanceRoutes);
        authenticatedUser = { _id: ids.trainer, role: "trainer", is_active: true };

        await request(app)
            .get("/attendance")
            .set("Authorization", `Bearer ${tokenFor("trainer", ids.trainer)}`)
            .expect(403);
        await request(app)
            .get("/attendance/reports/daily")
            .set("Authorization", `Bearer ${tokenFor("trainer", ids.trainer)}`)
            .expect(403);
    });

    test("scopes trainer attendance to currently assigned memberships", async () => {
        const app = appFor("/trainer", trainerRoutes);
        authenticatedUser = { _id: ids.trainer, role: "trainer", is_active: true };
        const membershipIds = [ids.membership];

        Membership.find.mockReturnValue({
            select: jest.fn().mockResolvedValue(
                membershipIds.map(_id => ({ _id }))
            )
        });
        Attendance.find.mockReturnValue({
            populate: jest.fn().mockReturnThis(),
            sort: jest.fn().mockResolvedValue([])
        });

        await request(app)
            .get("/trainer/attendance")
            .set("Authorization", `Bearer ${tokenFor("trainer", ids.trainer)}`)
            .expect(200);

        const assignedMembershipFilter = Membership.find.mock.calls[0][0];
        expect(assignedMembershipFilter.trainer_id.toString())
            .toBe(ids.trainer.toString());
        expect(assignedMembershipFilter.is_active).toBe(true);
        expect(assignedMembershipFilter.end_date.$gte).toBeInstanceOf(Date);
        expect(Attendance.find).toHaveBeenCalledWith({
            membership_id: { $in: membershipIds }
        });
    });
});

describe("trainer change approval", () => {
    const app = () => appFor("/memberships", trainerChangeRoutes);

    const useTransaction = () => {
        const session = {
            withTransaction: jest.fn(callback => callback()),
            endSession: jest.fn()
        };
        jest.spyOn(mongoose, "startSession").mockResolvedValue(session);
        return session;
    };

    test("requires an active membership to view member requests", async () => {
        await request(app())
            .get("/memberships/trainer-change-requests/my")
            .set("Authorization", `Bearer ${tokenFor()}`)
            .expect(403);

        expect(TrainerChangeRequest.find).not.toHaveBeenCalled();
    });

    test("requires an admin to approve or reject requests", async () => {
        authenticatedUser = { _id: ids.member, role: "member", is_active: true };
        const startSession = jest.spyOn(mongoose, "startSession");

        await request(app())
            .patch(`/memberships/trainer-change-requests/${ids.request}/approve`)
            .set("Authorization", `Bearer ${tokenFor()}`)
            .expect(403);

        expect(startSession).not.toHaveBeenCalled();
    });

    test("creates a pending trainer-change request for an active membership", async () => {
        authenticatedUser = { _id: ids.member, role: "member", is_active: true };
        Membership.findOne.mockResolvedValue({
            _id: ids.membership,
            member_id: ids.member,
            trainer_id: ids.trainer
        });
        TrainerChangeRequest.findOne.mockResolvedValue(null);
        TrainerChangeRequest.create.mockResolvedValue({
            _id: ids.request,
            membership_id: ids.membership,
            current_trainer_id: ids.trainer,
            requested_trainer_id: ids.otherTrainer,
            status: "pending",
            createdAt: new Date("2026-01-01T00:00:00.000Z")
        });
        User.findOne.mockResolvedValue({
            _id: ids.otherTrainer,
            role: "trainer",
            is_active: true
        });

        const response = await request(app())
            .post(`/memberships/${ids.membership}/trainer-change-requests`)
            .set("Authorization", `Bearer ${tokenFor()}`)
            .send({ requested_trainer_id: ids.otherTrainer })
            .expect(201);

        expect(response.body.status).toBe("pending");
        const requestData = TrainerChangeRequest.create.mock.calls[0][0];
        expect(requestData.member_id.toString()).toBe(ids.member.toString());
        expect(requestData.membership_id.toString())
            .toBe(ids.membership.toString());
        expect(requestData.requested_trainer_id.toString())
            .toBe(ids.otherTrainer.toString());
    });

    test("approves a request and changes the trainer transactionally", async () => {
        authenticatedUser = { _id: ids.admin, role: "admin", is_active: true };
        const session = useTransaction();
        const membership = {
            trainer_id: ids.trainer,
            save: jest.fn().mockResolvedValue(true)
        };
        const trainerRequest = {
            _id: ids.request,
            membership_id: ids.membership,
            member_id: ids.member,
            current_trainer_id: ids.trainer,
            requested_trainer_id: ids.otherTrainer,
            status: "pending",
            save: jest.fn().mockResolvedValue(true)
        };

        TrainerChangeRequest.findOne.mockReturnValue(queryResult(trainerRequest));
        Membership.findOne.mockReturnValue(queryResult(membership));
        User.findOne.mockReturnValue(queryResult({
            _id: ids.otherTrainer,
            role: "trainer",
            is_active: true
        }));

        const response = await request(app())
            .patch(`/memberships/trainer-change-requests/${ids.request}/approve`)
            .set("Authorization", `Bearer ${tokenFor("admin", ids.admin)}`)
            .expect(200);

        expect(membership.trainer_id).toEqual(ids.otherTrainer);
        expect(membership.save).toHaveBeenCalledWith({ session });
        expect(trainerRequest.status).toBe("approved");
        expect(trainerRequest.reviewed_by.toString()).toBe(ids.admin.toString());
        expect(trainerRequest.save).toHaveBeenCalledWith({ session });
        expect(session.endSession).toHaveBeenCalled();
        expect(response.body.status).toBe("approved");
    });

    test("rejects a request and records the reviewer without changing the membership", async () => {
        authenticatedUser = { _id: ids.admin, role: "admin", is_active: true };
        const session = useTransaction();
        const trainerRequest = {
            _id: ids.request,
            membership_id: ids.membership,
            current_trainer_id: ids.trainer,
            requested_trainer_id: ids.otherTrainer,
            status: "pending",
            save: jest.fn().mockResolvedValue(true)
        };
        TrainerChangeRequest.findOne.mockReturnValue(queryResult(trainerRequest));

        const response = await request(app())
            .patch(`/memberships/trainer-change-requests/${ids.request}/reject`)
            .set("Authorization", `Bearer ${tokenFor("admin", ids.admin)}`)
            .expect(200);

        expect(trainerRequest.status).toBe("rejected");
        expect(trainerRequest.reviewed_at).toBeInstanceOf(Date);
        expect(Membership.findOne).not.toHaveBeenCalled();
        expect(response.body.status).toBe("rejected");
        expect(session.endSession).toHaveBeenCalled();
    });
});

describe("plan integrity and public trainer privacy", () => {
    test("keeps plan listing public", async () => {
        const app = appFor("/plans", planRoutes);

        const response = await request(app)
            .get("/plans")
            .expect(200);

        expect(response.body).toEqual([{ _id: ids.plan.toString(), name: "Monthly" }]);
    });

    test("prevents deleting a plan referenced by an active membership", async () => {
        const app = appFor("/plans", planRoutes);
        authenticatedUser = { _id: ids.admin, role: "admin", is_active: true };
        Membership.findOne.mockResolvedValue({ _id: ids.membership });

        await request(app)
            .delete(`/plans/${ids.plan}`)
            .set("Authorization", `Bearer ${tokenFor("admin", ids.admin)}`)
            .expect(409);

        expect(Plan.findByIdAndDelete).not.toHaveBeenCalled();
    });

    test("does not select or expose trainer email in the public listing", async () => {
        const app = appFor("/memberships", membershipRoutes);
        User.find.mockReturnValue({
            select: jest.fn().mockImplementation(async fields => {
                expect(fields).toBe("name");
                return [{ _id: ids.trainer, name: "Coach" }];
            })
        });

        const response = await request(app)
            .get("/memberships/trainers")
            .expect(200);

        expect(response.body[0]).not.toHaveProperty("email");
    });
});
