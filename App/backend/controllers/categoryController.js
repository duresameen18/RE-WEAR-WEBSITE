import mongoose from "mongoose"; // Loads Mongoose validation errors for API response handling.
import Category from "../models/category.js"; // Loads the category model for database operations.

export async function addCategory(req, res) { // Creates a category from the submitted request body.
  try { // Attempts category creation and response handling.
    const category = await Category.create(req.body); // Persists the submitted category fields.
    return res.status(201).json(category); // Returns the new category with a created status.
  } catch (error) { // Handles validation, duplicate, and database errors.
    if (error instanceof mongoose.Error.ValidationError) { // Detects invalid category data.
      return res.status(400).json({ message: error.message }); // Returns the validation details to the client.
    } // Ends validation-error handling.
    if (error.code === 11000) { // Detects a duplicate unique field.
      return res.status(409).json({ message: "That category already exists." }); // Returns a conflict for an existing category.
    } // Ends duplicate-error handling.
    console.error("Could not save category:", error.message); // Logs an unexpected category persistence failure.
    return res.status(500).json({ message: "The category could not be saved." }); // Returns a generic server error.
  } // Completes category creation error handling.
} // Completes the category creation handler.

export async function getCategories(req, res) { // Lists the stored categories.
  try { // Attempts to query and return all categories.
    return res.json(await Category.find()); // Returns the categories found in the database.
  } catch (error) { // Handles database read failures.
    console.error("Could not load categories:", error.message); // Logs the category query failure.
    return res.status(500).json({ message: "Categories could not be loaded." }); // Returns a generic server error.
  } // Completes category listing error handling.
} // Completes the category listing handler.

export async function getCategory(req, res) { // Retrieves the category matching the route identifier.
  try { // Attempts to look up and return one category.
    const category = await Category.findOne({ id: req.params.id }); // Looks up the requested category by public ID.
    if (!category) return res.status(404).json({ message: "Category not found." }); // Returns not found when no category matches.
    return res.json(category); // Returns the matched category.
  } catch (error) { // Handles database lookup failures.
    console.error("Could not load category:", error.message); // Logs the category lookup failure.
    return res.status(500).json({ message: "The category could not be loaded." }); // Returns a generic server error.
  } // Completes single-category lookup error handling.
} // Completes the category retrieval handler.

export async function updateCategory(req, res) { // Updates the name and description of a category.
  try { // Attempts the validated category update.
    const category = await Category.findOneAndUpdate( // Locates and updates a category by its public identifier.
      { id: req.params.id }, // Selects the category requested by the route.
      { name: req.body.name, description: req.body.description }, // Applies the editable category fields.
      { returnDocument: "after", runValidators: true }, // Returns the updated document and validates the new fields.
    ); // Completes the category update query.
    if (!category) return res.status(404).json({ message: "Category not found." }); // Returns not found if no category matched.
    return res.json(category); // Returns the updated category.
  } catch (error) { // Handles validation, duplicate, and database errors.
    if (error instanceof mongoose.Error.ValidationError) { // Detects invalid updated category data.
      return res.status(400).json({ message: error.message }); // Returns the validation details to the client.
    } // Ends validation-error handling.
    if (error.code === 11000) { // Detects a duplicate unique field.
      return res.status(409).json({ message: "That category already exists." }); // Returns a conflict for an existing category.
    } // Ends duplicate-error handling.
    console.error("Could not update category:", error.message); // Logs an unexpected category update failure.
    return res.status(500).json({ message: "The category could not be updated." }); // Returns a generic server error.
  } // Completes category update error handling.
} // Completes the category update handler.

export async function deleteCategory(req, res) { // Deletes the category matching the route identifier.
  try { // Attempts category lookup and deletion.
    const category = await Category.findOneAndDelete({ id: req.params.id }); // Removes the requested category from storage.
    if (!category) return res.status(404).json({ message: "Category not found." }); // Returns not found when no category matched.
    return res.json({ message: "Category deleted successfully." }); // Confirms successful category deletion.
  } catch (error) { // Handles database deletion failures.
    console.error("Could not delete category:", error.message); // Logs the category deletion failure.
    return res.status(500).json({ message: "The category could not be deleted." }); // Returns a generic server error.
  } // Completes category deletion error handling.
} // Completes the category deletion handler.
