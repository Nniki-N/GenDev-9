interface VerticalManifest {
    name: string;
    version: string;
    sdkVersion: string;
    minProxyVersion: string;
}

export interface VersionCompatibility {
    compatible: boolean;
    verticalVersion: string;
    sdkVersion: string;
    minProxyVersion: string;
    proxyVersion: string;
    reason: string | null;
}

export interface SDKCompatibility {
    compatible: boolean;
    verticalSDKVersion: string;
    proxySDKVersion: string;
    reason: string | null;
}

function parseVersion(versionString: string): [number, number, number] {
    const parts = versionString.split(".");
    return [
        parseInt(parts[0] ?? "0", 10),
        parseInt(parts[1] ?? "0", 10),
        parseInt(parts[2] ?? "0", 10),
    ];
}

function isProxyVersionCompatible(
    proxyVersion: string,
    minProxyVersion: string,
): boolean {
    const [proxyMajor, proxyMinor, proxyPatch] = parseVersion(proxyVersion);
    const [reqMajor, reqMinor, reqPatch] = parseVersion(minProxyVersion);

    if (proxyMajor !== reqMajor) {
        return false;
    }

    if (proxyMinor !== reqMinor) {
        return proxyMinor > reqMinor;
    }

    return proxyPatch >= reqPatch;
}

function isSDKVersionCompatible(
    verticalSDKVersion: string,
    proxySDKVersion: string,
): boolean {
    const [vertMajor, vertMinor] = parseVersion(verticalSDKVersion);
    const [proxyMajor, proxyMinor] = parseVersion(proxySDKVersion);

    if (vertMajor !== proxyMajor) {
        return false;
    }

    return proxyMinor >= vertMinor;
}

export function checkVersionCompatibility(
    manifest: VerticalManifest,
    proxyVersion: string,
): VersionCompatibility {
    const compatible = isProxyVersionCompatible(
        proxyVersion,
        manifest.minProxyVersion,
    );

    return {
        compatible,
        verticalVersion: manifest.version,
        sdkVersion: manifest.sdkVersion,
        minProxyVersion: manifest.minProxyVersion,
        proxyVersion,
        reason: compatible
            ? null
            : `Vertical "${manifest.name}" requires proxy >= ${manifest.minProxyVersion}, but running proxy is ${proxyVersion}. Upgrade proxy or ask vertical team to lower minProxyVersion.`,
    };
}

export function checkSDKCompatibility(
    verticalSDKVersion: string,
    proxySDKVersion: string,
): SDKCompatibility {
    const compatible = isSDKVersionCompatible(
        verticalSDKVersion,
        proxySDKVersion,
    );

    return {
        compatible,
        verticalSDKVersion,
        proxySDKVersion,
        reason: compatible
            ? null
            : `SDK version mismatch: vertical uses SDK ${verticalSDKVersion}, but proxy uses SDK ${proxySDKVersion}. Incompatible APIs may cause failures.`,
    };
}

export async function fetchManifest(
    verticalUrl: string,
): Promise<VerticalManifest | null> {
    try {
        const manifestUrl = verticalUrl.replace(/\/mcp$/, "/manifest");
        const response = await fetch(manifestUrl, {
            signal: AbortSignal.timeout(5000),
        });

        if (!response.ok) {
            return null;
        }

        return (await response.json()) as VerticalManifest;
    } catch {
        return null;
    }
}
