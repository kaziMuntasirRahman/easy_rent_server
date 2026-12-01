import { Request, Response } from "express";
import { vehicleServices } from "./vehicle.service";

const addVehicle = async (req: Request, res: Response) => {
  try {
    const {
      vehicle_name,
      type,
      registration_number,
      daily_rent_price,
      availability_status,
    } = req.body;
    const result = await vehicleServices.addVehicle(
      vehicle_name,
      type,
      registration_number,
      daily_rent_price,
      availability_status
    );
    if (!result) {
      return res
        .status(500)
        .json({ success: false, message: "Failed to add vehicles" });
    }

    res.status(201).json({
      success: true,
      message: "Vehicle created successfully",
      data: result,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const toNumber = (value: unknown): number | undefined => {
  if (typeof value !== "string") return undefined;
  const num = Number(value);
  return Number.isFinite(num) ? num : undefined;
};

const getAllVehicles = async (req: Request, res: Response) => {
  try {
    const {
      search,
      type,
      availability_status,
      min_price,
      max_price,
      sort,
      page,
      limit,
    } = req.query;

    const validSorts = ["price_asc", "price_desc", "newest"];
    const sortValue =
      typeof sort === "string" && validSorts.includes(sort)
        ? (sort as "price_asc" | "price_desc" | "newest")
        : "newest";

    const result = await vehicleServices.getAllVehicles({
      search: typeof search === "string" ? search : undefined,
      type: typeof type === "string" ? type : undefined,
      availability_status:
        typeof availability_status === "string"
          ? availability_status
          : undefined,
      min_price: toNumber(min_price),
      max_price: toNumber(max_price),
      sort: sortValue,
      page: toNumber(page),
      limit: toNumber(limit),
    });

    const meta = {
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: Math.ceil(result.total / result.limit),
    };

    if (result.rowCount === 0) {
      return res.status(200).json({
        success: true,
        message: "No Vehicles found",
        data: [],
        meta,
      });
    }
    res.status(200).json({
      success: true,
      message: "Vehicles retrieved successfully",
      data: result.rows,
      meta,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const getVehicleById = async (req: Request, res: Response) => {
  try {
    const vehicleId = Number(req.params.vehicleId);

    const result = await vehicleServices.getVehicleById(vehicleId);
    if (result.rowCount === 0) {
      return res.status(200).json({
        success: true,
        message: `Vehicle bearing id ${vehicleId} doesn't exist.`,
      });
    }
    res.status(200).json({
      success: true,
      message: "Vehicles retrieved successfully",
      data: result.rows,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const updateVehicle = async (req: Request, res: Response) => {
  try {
    const vehicleId = Number(req.params.vehicleId);

    const {
      vehicle_name,
      type,
      registration_number,
      daily_rent_price,
      availability_status,
    } = req.body;

    const isVehicleExist = await vehicleServices.getVehicleById(vehicleId);
    if (!isVehicleExist) {
      return res.status(400).json({
        success: false,
        message: `Vehicle, bearing id ${vehicleId} doesn't exist.`,
      });
    }

    const existedVehicle = isVehicleExist.rows[0];

    const updatedVehicleName = vehicle_name ?? existedVehicle.name;
    const updatedVehicleType = type ?? existedVehicle.type;
    const updatedVehicleRegistrationNumber =
      registration_number ?? existedVehicle.registration_number;
    const updatedVehicleDailyRentPrice =
      daily_rent_price ?? existedVehicle.daily_rent_price;
    const updatedAvailabilityStatus =
      availability_status ?? existedVehicle.availability_status;

    const result = await vehicleServices.updateVehicle(
      vehicleId,
      updatedVehicleName,
      updatedVehicleType,
      updatedVehicleRegistrationNumber,
      updatedVehicleDailyRentPrice,
      updatedAvailabilityStatus
    );
    if (result.rowCount === 0) {
      return res
        .status(400)
        .json({ success: false, message: "Failed to update." });
    }

    return res.status(200).json({
      success: true,
      message: "Vehicle updated successfully",
      data: result.rows[0],
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const deleteVehicle = async (req: Request, res: Response) => {
  try {
    const vehicleId = Number(req.params.vehicleId);

    const result = await vehicleServices.deleteVehicle(vehicleId);
    console.log("point F");

    if (result.rowCount === 0) {
      return res
        .status(500)
        .json({ success: false, message: "Failed to delete" });
    }
    console.log("point G");

    return res
      .status(200)
      .json({ success: true, message: "Vehicle deleted successfully" });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const vehicleController = {
  addVehicle,
  getAllVehicles,
  getVehicleById,
  updateVehicle,
  deleteVehicle,
};
