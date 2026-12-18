"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ArcaService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = __importDefault(require("axios"));
const fast_xml_parser_1 = require("fast-xml-parser");
const child_process_1 = require("child_process");
const fs = __importStar(require("fs"));
const os = __importStar(require("os"));
const path = __importStar(require("path"));
const ENDPOINTS = {
    homo: {
        wsaa: "https://wsaahomo.afip.gov.ar/ws/services/LoginCms",
        wsfe: "https://wswhomo.afip.gov.ar/wsfev1/service.asmx",
    },
    prod: {
        wsaa: "https://wsaa.afip.gov.ar/ws/services/LoginCms",
        wsfe: "https://servicios1.afip.gov.ar/wsfev1/service.asmx",
    },
};
let ArcaService = class ArcaService {
    constructor() {
        this.parser = new fast_xml_parser_1.XMLParser({ ignoreAttributes: false });
    }
    get env() {
        return process.env.ARCA_ENV === "prod" ? "prod" : "homo";
    }
    get cuit() {
        return Number(process.env.ARCA_CUIT || "20285630038");
    }
    resolveCertPath(envKey, fallbackRel) {
        const raw = process.env[envKey] || fallbackRel;
        return path.isAbsolute(raw) ? raw : path.resolve(process.cwd(), raw);
    }
    getCachePath() {
        return path.resolve(process.cwd(), "certs", `ta_${this.env}.json`);
    }
    buildTraXml(service = "wsfe") {
        const now = Date.now();
        const genTime = new Date(now - 5 * 60 * 1000).toISOString();
        const expTime = new Date(now + 10 * 60 * 1000).toISOString();
        const uniqueId = Math.floor(now / 1000);
        return `<?xml version="1.0" encoding="UTF-8"?>
<loginTicketRequest version="1.0">
  <header>
    <uniqueId>${uniqueId}</uniqueId>
    <generationTime>${genTime}</generationTime>
    <expirationTime>${expTime}</expirationTime>
  </header>
  <service>${service}</service>
</loginTicketRequest>`;
    }
    signTraCms(traXml) {
        const keyPath = this.resolveCertPath("ARCA_KEY_PATH", "./certs/privada.key");
        const certPath = this.resolveCertPath("ARCA_CERT_PATH", "./certs/almacen_homo_6cf69fea7b56fa95.crt");
        const opensslBin = process.env.ARCA_OPENSSL_PATH ||
            "C:\\Program Files\\Git\\usr\\bin\\openssl.exe";
        const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "arca-wsaa-"));
        const traFile = path.join(tmpDir, "tra.xml");
        const cmsDerFile = path.join(tmpDir, "tra.cms.der");
        try {
            fs.writeFileSync(traFile, traXml, "utf8");
            (0, child_process_1.execFileSync)(opensslBin, [
                "cms",
                "-sign",
                "-in",
                traFile,
                "-out",
                cmsDerFile,
                "-signer",
                certPath,
                "-inkey",
                keyPath,
                "-nodetach",
                "-outform",
                "DER",
            ], { stdio: "pipe" });
            return fs.readFileSync(cmsDerFile).toString("base64");
        }
        catch (err) {
            throw new common_1.InternalServerErrorException(`Error firmando TRA con OpenSSL: ${err.message}`);
        }
        finally {
            fs.rmSync(tmpDir, { recursive: true, force: true });
        }
    }
    async getAuthTicket() {
        const cachePath = this.getCachePath();
        if (fs.existsSync(cachePath)) {
            const cached = JSON.parse(fs.readFileSync(cachePath, "utf8"));
            if (new Date(cached.expirationTime).getTime() - 60000 > Date.now()) {
                return { token: cached.token, sign: cached.sign };
            }
        }
        const cmsBase64 = this.signTraCms(this.buildTraXml("wsfe"));
        const soapEnvelope = `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:wsaa="http://wsaa.view.sva.afip.gov.ar/param/loginCms">
  <soapenv:Header/>
  <soapenv:Body>
    <wsaa:loginCms>
      <wsaa:in0>${cmsBase64}</wsaa:in0>
    </wsaa:loginCms>
  </soapenv:Body>
</soapenv:Envelope>`;
        let data;
        try {
            const res = await axios_1.default.post(ENDPOINTS[this.env].wsaa, soapEnvelope, {
                headers: {
                    "Content-Type": "text/xml; charset=utf-8",
                    SOAPAction: "",
                },
            });
            data = res.data;
        }
        catch (err) {
            const soapFault = err?.response?.data;
            console.error("WSAA SOAP FAULT:", soapFault || err?.message);
            throw new common_1.InternalServerErrorException(typeof soapFault === "string"
                ? soapFault
                : err?.message || "Error en WSAA loginCms");
        }
        const parsed = this.parser.parse(data);
        const loginReturn = parsed?.["soapenv:Envelope"]?.["soapenv:Body"]?.loginCmsResponse
            ?.loginCmsReturn ??
            parsed?.["SOAP-ENV:Envelope"]?.["SOAP-ENV:Body"]?.loginCmsResponse
                ?.loginCmsReturn;
        if (!loginReturn) {
            throw new common_1.InternalServerErrorException("Respuesta WSAA inválida");
        }
        const taParsed = this.parser.parse(loginReturn)?.loginTicketResponse;
        const token = taParsed?.credentials?.token;
        const sign = taParsed?.credentials?.sign;
        const expirationTime = taParsed?.header?.expirationTime;
        if (!token || !sign) {
            throw new common_1.InternalServerErrorException("No se obtuvo Token/Sign de WSAA");
        }
        const toSave = { token, sign, expirationTime };
        fs.writeFileSync(cachePath, JSON.stringify(toSave, null, 2), "utf8");
        return { token, sign };
    }
    async callWsfe(soapAction, bodyXml) {
        const envelope = `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:ar="http://ar.gov.afip.dif.FEV1/">
  <soapenv:Header/>
  <soapenv:Body>
    ${bodyXml}
  </soapenv:Body>
</soapenv:Envelope>`;
        let data;
        try {
            const res = await axios_1.default.post(ENDPOINTS[this.env].wsfe, envelope, {
                headers: {
                    "Content-Type": "text/xml; charset=utf-8",
                    SOAPAction: `http://ar.gov.afip.dif.FEV1/${soapAction}`,
                },
            });
            data = res.data;
        }
        catch (err) {
            const soapFault = err?.response?.data;
            console.error(`WSFE ${soapAction} FAULT:`, soapFault || err?.message);
            throw new common_1.InternalServerErrorException(typeof soapFault === "string"
                ? soapFault
                : err?.message || `Error en WSFE ${soapAction}`);
        }
        return this.parser.parse(data);
    }
    extractSoapBody(parsed) {
        return (parsed?.["soap:Envelope"]?.["soap:Body"] ??
            parsed?.["soapenv:Envelope"]?.["soapenv:Body"] ??
            parsed?.["SOAP-ENV:Envelope"]?.["SOAP-ENV:Body"] ??
            {});
    }
    async obtenerUltimoComprobante(ptoVta, cbteTipo) {
        const { token, sign } = await this.getAuthTicket();
        const body = `<ar:FECompUltimoAutorizado>
      <ar:Auth>
        <ar:Token>${token}</ar:Token>
        <ar:Sign>${sign}</ar:Sign>
        <ar:Cuit>${this.cuit}</ar:Cuit>
      </ar:Auth>
      <ar:PtoVta>${ptoVta}</ar:PtoVta>
      <ar:CbteTipo>${cbteTipo}</ar:CbteTipo>
    </ar:FECompUltimoAutorizado>`;
        const parsed = await this.callWsfe("FECompUltimoAutorizado", body);
        const soapBody = this.extractSoapBody(parsed);
        const result = soapBody?.FECompUltimoAutorizadoResponse?.FECompUltimoAutorizadoResult;
        return Number(result?.CbteNro ?? 0);
    }
    async emitirComprobante(dto) {
        const ptoVta = Number(dto.ptoVta ?? Number(process.env.ARCA_PTO_VTA || 6));
        const cbteTipo = Number(dto.cbteTipo ?? Number(process.env.ARCA_TIPO_CBTE || 6));
        const concepto = Number(dto.concepto ?? 1);
        const docTipo = Number(dto.docTipo ?? 99);
        const docNro = Number(dto.docNro ?? 0) || 0;
        const condicionIvaReceptorId = Number(dto.condicionIvaReceptorId ?? process.env.ARCA_COND_IVA_RECEPTOR ?? 5);
        const rawTotal = Number(dto.importeTotal ?? dto.impTotal);
        if (!Number.isFinite(rawTotal) || rawTotal <= 0) {
            throw new common_1.InternalServerErrorException("Importe total inválido para emitir comprobante en ARCA");
        }
        const impTotal = Number(rawTotal.toFixed(2));
        const rawNeto = cbteTipo === 11
            ? impTotal
            : Number(dto.importeNeto ?? dto.impNeto ?? impTotal);
        const impNeto = Number((Number.isFinite(rawNeto) ? rawNeto : impTotal).toFixed(2));
        const rawIva = cbteTipo === 11 ? 0 : Number(dto.importeIva ?? dto.impIva ?? 0);
        const impIva = Number((Number.isFinite(rawIva) ? rawIva : 0).toFixed(2));
        const { token, sign } = await this.getAuthTicket();
        const ultimo = await this.obtenerUltimoComprobante(ptoVta, cbteTipo);
        const nroComprobante = ultimo + 1;
        const fecha = String(dto.cbteFch || new Date().toISOString().slice(0, 10)).replace(/-/g, "");
        const ivaBlock = cbteTipo === 11 || impIva === 0
            ? ""
            : `<ar:Iva><ar:AlicIva><ar:Id>5</ar:Id><ar:BaseImp>${impNeto}</ar:BaseImp><ar:Importe>${impIva}</ar:Importe></ar:AlicIva></ar:Iva>`;
        const body = `<ar:FECAESolicitar>
      <ar:Auth>
        <ar:Token>${token}</ar:Token>
        <ar:Sign>${sign}</ar:Sign>
        <ar:Cuit>${this.cuit}</ar:Cuit>
      </ar:Auth>
      <ar:FeCAEReq>
        <ar:FeCabReq>
          <ar:CantReg>1</ar:CantReg>
          <ar:PtoVta>${ptoVta}</ar:PtoVta>
          <ar:CbteTipo>${cbteTipo}</ar:CbteTipo>
        </ar:FeCabReq>
        <ar:FeDetReq>
          <ar:FECAEDetRequest>
            <ar:Concepto>${concepto}</ar:Concepto>
            <ar:DocTipo>${docTipo}</ar:DocTipo>
            <ar:DocNro>${docNro}</ar:DocNro>
            <ar:CbteDesde>${nroComprobante}</ar:CbteDesde>
            <ar:CbteHasta>${nroComprobante}</ar:CbteHasta>
            <ar:CbteFch>${fecha}</ar:CbteFch>
            <ar:ImpTotal>${impTotal}</ar:ImpTotal>
            <ar:ImpTotConc>0</ar:ImpTotConc>
            <ar:ImpNeto>${impNeto}</ar:ImpNeto>
            <ar:ImpOpEx>0</ar:ImpOpEx>
            <ar:ImpIVA>${impIva}</ar:ImpIVA>
            <ar:ImpTrib>0</ar:ImpTrib>
            <ar:MonId>PES</ar:MonId>
            <ar:MonCotiz>1</ar:MonCotiz>
            <ar:CondicionIVAReceptorId>${condicionIvaReceptorId}</ar:CondicionIVAReceptorId>
            ${ivaBlock}
          </ar:FECAEDetRequest>
        </ar:FeDetReq>
      </ar:FeCAEReq>
    </ar:FECAESolicitar>`;
        const parsed = await this.callWsfe("FECAESolicitar", body);
        const soapBody = this.extractSoapBody(parsed);
        const res = soapBody?.FECAESolicitarResponse?.FECAESolicitarResult;
        console.error("WSFE FECAESolicitar RESULT:", JSON.stringify(res, null, 2));
        const detRaw = res?.FeDetResp?.FECAEDetResponse;
        const det = Array.isArray(detRaw) ? detRaw[0] : detRaw;
        const cae = det?.CAE ?? null;
        const resultado = det?.Resultado ?? res?.FeCabResp?.Resultado ?? null;
        const rawObs = det?.Observaciones?.Obs;
        const observaciones = Array.isArray(rawObs)
            ? rawObs
            : rawObs
                ? [rawObs]
                : [];
        const rawErr = res?.Errors?.Err;
        const errores = Array.isArray(rawErr) ? rawErr : rawErr ? [rawErr] : [];
        const ok = resultado === "A" && Boolean(cae);
        const primerError = errores[0] || observaciones[0] || null;
        const errorMsg = ok
            ? null
            : primerError?.Msg ||
                primerError?.msg ||
                "Comprobante rechazado por ARCA";
        return {
            ok,
            resultado,
            cae,
            caeVto: det?.CAEFchVto ?? null,
            ptoVta,
            cbteTipo,
            nroComprobante,
            observaciones,
            errores,
            error: errorMsg,
        };
    }
};
exports.ArcaService = ArcaService;
exports.ArcaService = ArcaService = __decorate([
    (0, common_1.Injectable)()
], ArcaService);
