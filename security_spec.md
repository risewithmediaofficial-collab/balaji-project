# Security Specification: StudentFlow

## 1. Data Invariants
- A student must belong to a valid class.
- Attendance can only be marked if the student exists.
- Teachers can only manage students and assignments in classes they are assigned to (or all if admin).
- Geofence validation is performed client-side but stored as a boolean field that can only be set during creation by an authorized user (teacher).

## 2. The Dirty Dozen Payloads (Target: Deny)
1. **Identity Spoofing**: User A trying to create a student with `studentId` that doesn't match their provided identity (if students could self-register).
2. **Role Escalation**: Teacher trying to update their own role to 'admin' in `users/{uid}`.
3. **Ghost Student**: Creating an attendance record for a `studentId` that does not exist in the `students` collection.
4. **Time Travel**: Setting `timestamp` in attendance to a future date or a date in the past (must use `request.time`).
5. **Geofence Bypass**: Manually setting `geofenceValid: true` while being outside the bounds (though this is a logical check, we enforce immutability on certain fields).
6. **Orphaned Assignment**: Creating an assignment for a `classId` that doesn't exist.
7. **Mass Deletion**: Unauthorized user trying to delete all student records.
8. **PII Leak**: Non-teacher/admin trying to read all student emails.
9. **Duplicate Attendance**: Rapid repeated creation of attendance within seconds.
10. **Descriptor Injection**: Injecting a 10MB array into `faceDescriptors`.
11. **System Field Pollution**: Updating `isSuspicious` flag on an attendance record without being a teacher/admin.
12. **Class Hijacking**: Changing the `teacherId` of a class to oneself without admin permission.

## 3. Test Runner Concept
We will use `firestore.rules` to enforce these. Specifically:
- `isValidStudent()`: checks data shape, sizes, and references.
- `isValidAttendance()`: checks references and `request.time`.
- `isTeacher(classId)`: checks if the current user is recorded as a teacher for that class.
