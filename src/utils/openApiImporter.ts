import JSZip from 'jszip';
import yaml from 'js-yaml';
import { ApiEndpoint, SchemaField } from '../types/firstvision';

interface OpenApiImportResult {
  matchedCount: number;
  filesParsed: number;
  updatedEndpoints: Record<string, Partial<ApiEndpoint>>;
}

function resolveRef(spec: any, schema: any, depth = 0): any {
  if (!schema || depth > 5) return schema;
  if (schema.$ref && typeof schema.$ref === 'string') {
    const parts = schema.$ref.replace(/^#\//, '').split('/');
    let cur = spec;
    for (const p of parts) {
      cur = cur?.[p];
    }
    return cur ? resolveRef(spec, cur, depth + 1) : schema;
  }
  return schema;
}

function extractFieldsFromSchema(
  spec: any,
  schema: any,
  location: 'body' | 'response',
  prefix = '',
  depth = 0
): SchemaField[] {
  const resolved = resolveRef(spec, schema, depth);
  if (!resolved || !resolved.properties || depth > 2) return [];

  const requiredSet = new Set<string>(Array.isArray(resolved.required) ? resolved.required : []);
  const fields: SchemaField[] = [];

  for (const [propName, rawProp] of Object.entries<any>(resolved.properties)) {
    const prop = resolveRef(spec, rawProp, depth + 1);
    const fullName = prefix ? `${prefix}.${propName}` : propName;
    const isRequired = requiredSet.has(propName);

    if (prop?.type === 'object' && prop.properties && depth < 2) {
      fields.push(...extractFieldsFromSchema(spec, prop, location, fullName, depth + 1));
    } else {
      fields.push({
        name: fullName,
        location,
        type: (prop?.type as any) || 'string',
        required: isRequired,
        maxLength: prop?.maxLength,
        pattern: prop?.pattern,
        format: prop?.format,
        enumValues: Array.isArray(prop?.enum) ? prop.enum.map(String) : undefined,
        example: prop?.example !== undefined ? String(prop.example) : undefined,
        description: prop?.description || `${propName} (${prop?.type || 'string'})`,
      });
    }
  }
  return fields;
}

export async function parseOpenApiZip(
  file: File,
  existingApis: ApiEndpoint[]
): Promise<OpenApiImportResult> {
  const zip = await JSZip.loadAsync(file);
  const updatedEndpoints: Record<string, Partial<ApiEndpoint>> = {};
  let filesParsed = 0;
  let matchedCount = 0;

  const byPath = new Map<string, ApiEndpoint>();
  const byOp = new Map<string, ApiEndpoint>();
  for (const api of existingApis) {
    byPath.set(api.path.toLowerCase(), api);
    byOp.set(api.operation.toLowerCase(), api);
  }

  for (const [filename, entry] of Object.entries(zip.files)) {
    if (entry.dir) continue;
    if (!filename.endsWith('.json') && !filename.endsWith('.yaml') && !filename.endsWith('.yml')) {
      continue;
    }

    try {
      const content = await entry.async('string');
      const spec: any = filename.endsWith('.json') ? JSON.parse(content) : yaml.load(content);
      if (!spec || !spec.paths) continue;
      filesParsed++;

      for (const [rawPath, pathItem] of Object.entries<any>(spec.paths)) {
        for (const [method, opObj] of Object.entries<any>(pathItem || {})) {
          if (!['post', 'get', 'put', 'delete'].includes(method.toLowerCase())) continue;
          const normPath = rawPath.toLowerCase();
          const lastSeg = normPath.split('/').filter(Boolean).pop() || '';
          const matched = byPath.get(normPath) || byOp.get(lastSeg);
          if (!matched) continue;

          const headers: SchemaField[] = [];
          const params = [...(pathItem.parameters || []), ...(opObj.parameters || [])];
          for (const rawParam of params) {
            const param = resolveRef(spec, rawParam);
            if (param?.in === 'header') {
              headers.push({
                name: param.name,
                location: 'header',
                type: param.schema?.type || param.type || 'string',
                required: Boolean(param.required),
                example: param.example ? String(param.example) : undefined,
                description: param.description || '',
              });
            }
          }

          let reqSchema = opObj.requestBody?.content?.['application/json']?.schema
            || opObj.requestBody?.content?.['application/x-www-form-urlencoded']?.schema;
          if (!reqSchema && Array.isArray(opObj.parameters)) {
            const bodyParam = opObj.parameters.find((p: any) => p.in === 'body');
            reqSchema = bodyParam?.schema;
          }

          const res200 = opObj.responses?.['200'] || opObj.responses?.[200];
          const resSchema = res200?.content?.['application/json']?.schema || res200?.schema;

          const requestFields = reqSchema ? extractFieldsFromSchema(spec, reqSchema, 'body') : matched.requestFields;
          const responseFields = resSchema ? extractFieldsFromSchema(spec, resSchema, 'response') : matched.responseFields;

          updatedEndpoints[matched.id] = {
            summary: opObj.summary || opObj.description || matched.summary,
            schemaSource: 'openapi-imported',
            headers: headers.length > 0 ? headers : matched.headers,
            requestFields: requestFields.length > 0 ? requestFields : matched.requestFields,
            responseFields: responseFields.length > 0 ? responseFields : matched.responseFields,
          };
          matchedCount++;
        }
      }
    } catch {
      // Skip malformed spec files gracefully
    }
  }

  return { matchedCount, filesParsed, updatedEndpoints };
}
