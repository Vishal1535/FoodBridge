// Sirf Donor role check karne ke liye dedicated middleware
export const isDonor = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized! Please log in first.",
    });
  }

  if (req.user.role !== "donor") {
    return res.status(403).json({
      success: false,
      message: "Access denied! Only donors can perform this action.",
    });
  }

  next();
};
