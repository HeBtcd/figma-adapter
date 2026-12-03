function isPlainObject(value) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}
function typeOf(value) {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value;
}
function fieldPath(path, key) {
  return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key) ? `${path}.${key}` : `${path}[${JSON.stringify(key)}]`;
}
function addError(errors, path, message) {
  errors.push(`${path}: ${message}`);
}
function addTypeError(errors, path, expected, value) {
  addError(errors, path, `expected ${expected}, got ${typeOf(value)}`);
}
function validateJsonValue(value, path = "$", errors = [], active = new Set()) {
  if (value === null) return errors;
  const type = typeof value;
  if (type === "string" || type === "boolean") return errors;
  if (type === "number") {
    if (!Number.isFinite(value)) addError(errors, path, "expected a finite JSON number");
    return errors;
  }
  if (Array.isArray(value)) {
    if (active.has(value)) {
      addError(errors, path, "circular structures are not valid JSON data");
      return errors;
    }
    active.add(value);
    for (let index = 0; index < value.length; index += 1) {
      validateJsonValue(value[index], `${path}[${index}]`, errors, active);
    }
    active.delete(value);
    return errors;
  }
  if (type === "object") {
    if (!isPlainObject(value) || active.has(value)) {
      addError(errors, path, active.has(value) ? "circular structures are not valid JSON data" : `expected a plain JSON object, got ${typeOf(value)}`);
      return errors;
    }
    active.add(value);
    for (const key of Object.keys(value)) {
      validateJsonValue(value[key], fieldPath(path, key), errors, active);
    }
    active.delete(value);
    return errors;
  }
  addError(errors, path, `expected JSON data, got ${type}`);
  return errors;
}
function expectObject(value, path, errors) {
  if (!isPlainObject(value)) {
    addTypeError(errors, path, "object", value);
    return false;
  }
  return true;
}
function expectArray(value, path, errors) {
  if (!Array.isArray(value)) {
    addTypeError(errors, path, "array", value);
    return false;
  }
  return true;
}
function expectString(value, path, errors) {
  if (typeof value !== "string") {
    addTypeError(errors, path, "string", value);
    return false;
  }
  return true;
}
function expectBoolean(value, path, errors) {
  if (typeof value !== "boolean") {
    addTypeError(errors, path, "boolean", value);
    return false;
  }
  return true;
}
function expectEnum(value, allowed, path, errors) {
  if (!allowed.has(value)) {
    addError(errors, path, `expected one of ${Array.from(allowed).map((item) => JSON.stringify(item)).join(", ")}`);
    return false;
  }
  return true;
}
function expectNonNegativeInteger(value, path, errors) {
  if (!Number.isInteger(value) || value < 0) {
    addError(errors, path, "expected a non-negative integer");
    return false;
  }
  return true;
}
function expectPositiveInteger(value, path, errors) {
  if (!Number.isInteger(value) || value < 1) {
    addError(errors, path, "expected a positive integer");
    return false;
  }
  return true;
}
function validateStringArray(value, path, errors) {
  if (!expectArray(value, path, errors)) return false;
  let ok = true;
  for (let index = 0; index < value.length; index += 1) {
    ok = expectString(value[index], `${path}[${index}]`, errors) && ok;
  }
  return ok;
}
function validateStringMap(value, path, errors) {
  if (!expectObject(value, path, errors)) return false;
  let ok = true;
  for (const key of Object.keys(value)) {
    ok = expectString(value[key], fieldPath(path, key), errors) && ok;
  }
  return ok;
}
function validateExactSchema(value, schema, path, errors) {
  if (value !== schema) addError(errors, fieldPath(path, "schema"), `expected ${JSON.stringify(schema)}`);
}
function finishParse(value, errors, key) {
  return errors.length === 0 ? { ok: true, [key]: value } : { ok: false, errors };
}
export {
  addError,
  addTypeError,
  expectArray,
  expectBoolean,
  expectEnum,
  expectNonNegativeInteger,
  expectObject,
  expectPositiveInteger,
  expectString,
  fieldPath,
  finishParse,
  isPlainObject,
  typeOf,
  validateExactSchema,
  validateJsonValue,
  validateStringArray,
  validateStringMap
};
