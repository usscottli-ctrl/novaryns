import { NextResponse } from "next/server";
import { dbEnabled } from "@/lib/db";
import {
  decryptFromClient,
  getAdminView,
  saveOpenAIKey,
  saveOpenAIModel,
  saveCustomImageModels,
  saveOpenAIBaseUrl,
  saveCutoutModel,
  saveReplicateToken,
  saveChatLLMKey,
  saveChatLLMModel,
  saveChatLLMBaseUrl,
  saveReplicateModel,
  saveBrand,
  saveSitePages,
} from "@/lib/settings";
import { requireAdmin, setAdminPassword } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function guard(req: Request): Promise<NextResponse | null> {
  if (!dbEnabled) {
    return NextResponse.json({ error: "未配置数据库，管理设置不可用" }, { status: 503 });
  }
  if (!(await requireAdmin(req))) {
    return NextResponse.json({ error: "需要管理员身份" }, { status: 403 });
  }
  return null;
}

export async function GET(req: Request) {
  const blocked = await guard(req);
  if (blocked) return blocked;
  return NextResponse.json(await getAdminView());
}

export async function POST(req: Request) {
  const blocked = await guard(req);
  if (blocked) return blocked;

  let body: {
    model?: string;
    customImageModels?: string;
    cutoutModel?: string;
    replicateModel?: string;
    encryptedBaseUrl?: string;
    baseUrlPlain?: string;
    baseUrlClear?: boolean;
    encryptedKey?: string;
    keyPlain?: string;
    encryptedReplicateToken?: string;
    replicateTokenPlain?: string;
    chatLlmModel?: string;
    chatLlmBaseUrl?: string;
    encryptedChatLlmKey?: string;
    chatLlmKeyPlain?: string;
    brandName?: string;
    brandLogo?: string;
    pageAbout?: string;
    pageContact?: string;
    newAdminPassword?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "请求体无效" }, { status: 400 });
  }

  try {
    if (typeof body.model === "string" && body.model.trim()) {
      await saveOpenAIModel(body.model);
    }
    if (body.baseUrlClear === true) {
      await saveOpenAIBaseUrl("");
    } else if (typeof body.encryptedBaseUrl === "string" && body.encryptedBaseUrl.trim()) {
      const plain = await decryptFromClient(body.encryptedBaseUrl);
      if (!plain || !plain.trim()) {
        return NextResponse.json({ error: "解密后的接口地址无效" }, { status: 400 });
      }
      await saveOpenAIBaseUrl(plain.trim());
    } else if (typeof body.baseUrlPlain === "string" && body.baseUrlPlain.trim()) {
      await saveOpenAIBaseUrl(body.baseUrlPlain.trim());
    }
    if (typeof body.cutoutModel === "string" && body.cutoutModel.trim()) {
      await saveCutoutModel(body.cutoutModel);
    }
    if (typeof body.replicateModel === "string" && body.replicateModel.trim()) {
      await saveReplicateModel(body.replicateModel);
    }
    if (typeof body.customImageModels === "string") {
      await saveCustomImageModels(body.customImageModels);
    }
    if (body.encryptedKey) {
      const plain = await decryptFromClient(body.encryptedKey);
      if (!plain || plain.length < 8) {
        return NextResponse.json({ error: "解密后的 API Key 无效" }, { status: 400 });
      }
      await saveOpenAIKey(plain);
    } else if (typeof body.keyPlain === "string" && body.keyPlain.trim()) {
      if (body.keyPlain.trim().length < 8) {
        return NextResponse.json({ error: "API Key 无效" }, { status: 400 });
      }
      await saveOpenAIKey(body.keyPlain.trim());
    }
    if (body.encryptedReplicateToken) {
      const plain = await decryptFromClient(body.encryptedReplicateToken);
      if (!plain || plain.length < 8) {
        return NextResponse.json({ error: "解密后的 Replicate Token 无效" }, { status: 400 });
      }
      await saveReplicateToken(plain);
    } else if (typeof body.replicateTokenPlain === "string" && body.replicateTokenPlain.trim()) {
      if (body.replicateTokenPlain.trim().length < 8) {
        return NextResponse.json({ error: "Replicate Token 无效" }, { status: 400 });
      }
      await saveReplicateToken(body.replicateTokenPlain.trim());
    }
    if (typeof body.chatLlmModel === "string") {
      await saveChatLLMModel(body.chatLlmModel);
    }
    if (typeof body.chatLlmBaseUrl === "string") {
      await saveChatLLMBaseUrl(body.chatLlmBaseUrl);
    }
    if (body.encryptedChatLlmKey) {
      const plain = await decryptFromClient(body.encryptedChatLlmKey);
      if (!plain || plain.length < 8) {
        return NextResponse.json({ error: "解密后的识图模型 API Key 无效" }, { status: 400 });
      }
      await saveChatLLMKey(plain);
    } else if (typeof body.chatLlmKeyPlain === "string" && body.chatLlmKeyPlain.trim()) {
      if (body.chatLlmKeyPlain.trim().length < 8) {
        return NextResponse.json({ error: "识图模型 API Key 无效" }, { status: 400 });
      }
      await saveChatLLMKey(body.chatLlmKeyPlain.trim());
    }
    if (typeof body.brandName === "string" || typeof body.brandLogo === "string") {
      await saveBrand({ name: body.brandName, logo: body.brandLogo });
    }
    if (typeof body.pageAbout === "string" || typeof body.pageContact === "string") {
      await saveSitePages({ about: body.pageAbout, contact: body.pageContact });
    }
    if (typeof body.newAdminPassword === "string" && body.newAdminPassword.length > 0) {
      if (body.newAdminPassword.length < 6) {
        return NextResponse.json({ error: "新密码至少 6 位" }, { status: 400 });
      }
      await setAdminPassword(body.newAdminPassword);
    }
    return NextResponse.json(await getAdminView());
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "保存失败" },
      { status: 500 }
    );
  }
}
