import pool from "../../config/db";

const addVehicle = async (
  vehicle_name: string,
  type: string,
  registration_number: string,
  daily_rent_price: number,
  availability_status: string
) => {
  const result = await pool.query(
    `INSERT INTO vehicles(vehicle_name, type, registration_number, daily_rent_price, availability_status) VALUES($1, $2, $3, $4, $5) RETURNING *`,
    [
      vehicle_name,
      type,
      registration_number,
      daily_rent_price,
      availability_status,
    ]
  );
  if (result.rowCount === 0) return null;
  return result.rows[0];
};

export interface VehicleListFilters {
  search?: string;
  type?: string;
  availability_status?: string;
  min_price?: number;
  max_price?: number;
  sort?: "price_asc" | "price_desc" | "newest";
  page?: number;
  limit?: number;
}

const getAllVehicles = async (filters: VehicleListFilters = {}) => {
  const conditions: string[] = [];
  const values: (string | number)[] = [];

  if (filters.search) {
    values.push(`%${filters.search}%`);
    conditions.push(
      `(vehicle_name ILIKE $${values.length} OR registration_number ILIKE $${values.length})`
    );
  }
  if (filters.type) {
    values.push(filters.type);
    conditions.push(`type = $${values.length}`);
  }
  if (filters.availability_status) {
    values.push(filters.availability_status);
    conditions.push(`availability_status = $${values.length}`);
  }
  if (filters.min_price !== undefined) {
    values.push(filters.min_price);
    conditions.push(`daily_rent_price >= $${values.length}`);
  }
  if (filters.max_price !== undefined) {
    values.push(filters.max_price);
    conditions.push(`daily_rent_price <= $${values.length}`);
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const sortMap: Record<string, string> = {
    price_asc: "daily_rent_price ASC",
    price_desc: "daily_rent_price DESC",
    newest: "id DESC",
  };
  const orderBy = sortMap[filters.sort ?? "newest"] ?? "id DESC";

  const page = Math.max(1, Math.floor(filters.page ?? 1) || 1);
  const limit = Math.min(
    100,
    Math.max(1, Math.floor(filters.limit ?? 20) || 20)
  );
  const offset = (page - 1) * limit;

  const totalResult = await pool.query(
    `SELECT COUNT(*)::int AS total FROM vehicles ${whereClause}`,
    values
  );
  const total = totalResult.rows[0].total as number;

  const result = await pool.query(
    `SELECT * FROM vehicles ${whereClause} ORDER BY ${orderBy} LIMIT $${
      values.length + 1
    } OFFSET $${values.length + 2}`,
    [...values, limit, offset]
  );

  return {
    rows: result.rows,
    rowCount: result.rowCount,
    total,
    page,
    limit,
  };
};

const getVehicleById = async (vehicleId: number) =>
  await pool.query(`SELECT * FROM vehicles WHERE id=$1`, [vehicleId]);

const updateVehicle = async (
  id: number,
  vehicle_name: string,
  type: string,
  registration_number: string,
  daily_rent_price: number,
  availability_status: string
) =>
  await pool.query(
    `
    UPDATE vehicles
    SET vehicle_name=$1, type=$2, registration_number=$3, daily_rent_price=$4, availability_status=$5
    WHERE id=$6
    RETURNING id, vehicle_name, type, registration_number, daily_rent_price, availability_status
   `,
    [
      vehicle_name,
      type,
      registration_number,
      daily_rent_price,
      availability_status,
      id,
    ]
  );

const deleteVehicle = async (vehicleId: number) => {
  console.log(`vehicleId: ${vehicleId}`);
  console.log(`type of vehicleId: ${typeof vehicleId}`);

  const isVehicleExist = await vehicleServices.getVehicleById(vehicleId);

  if (!isVehicleExist) {
    throw new Error(`Vehicle, bearing id ${vehicleId} doesn't exist.`);
  }

  const existedVehicle = isVehicleExist.rows[0];

  if (existedVehicle.availability_status === "booked") {
    throw new Error(
      `Can not delete vehicle, bearing id ${vehicleId} because it is booked. `
    );
  }

  return await pool.query(
    `DELETE FROM vehicles WHERE id=$1 AND availability_status='available' RETURNING *`,
    [vehicleId]
  );
};

export const vehicleServices = {
  addVehicle,
  getAllVehicles,
  getVehicleById,
  updateVehicle,
  deleteVehicle,
};
