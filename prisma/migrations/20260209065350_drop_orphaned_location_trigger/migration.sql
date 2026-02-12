-- Drop the orphaned trigger and function that reference the deleted location column
DROP TRIGGER IF EXISTS room_location_trigger ON "room";
DROP FUNCTION IF EXISTS update_room_location();
