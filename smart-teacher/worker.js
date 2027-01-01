// Cloudflare Workers AI-backed smart teacher Worker; deployed through Cloudflare Git integration.
const APP_ORIGINS = new Set([
  "https://amiraammiirr1000-ai.github.io",
  "capacitor://localhost",
  "https://localhost",
  "http://localhost"
]);

function corsHeaders(origin) {
  const allowed = APP_ORIGINS.has(origin) || origin === "http://localhost:8788";
  return {
    ...(allowed ? { "Access-Control-Allow-Origin": origin } : {}),
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}
function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...corsHeaders(origin) }
  });
}

function smsHookError(status, message) {
  // Supabase Auth HTTP hooks parse hook errors only from HTTP 200/202
  // responses, using the nested { error: { message, http_code } } shape.
  return new Response(JSON.stringify({
    error: { message, http_code: status }
  }), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

async function sendSmsFromSupabase(request, env) {
  const secret = env.SUPABASE_SMS_HOOK_SECRET || "";
  if (!secret.startsWith("v1,whsec_") || !env.SMSIR_API_KEY) {
    return smsHookError(503, "SMS hook configuration missing");
  }
  const raw = await request.text();
  const id = request.headers.get("webhook-id") || "";
  const ts = request.headers.get("webhook-timestamp") || "";
  const sig = request.headers.get("webhook-signature") || "";
  const stamp = Number(ts);
  if (!id || !ts || !sig || !Number.isFinite(stamp) || Math.abs(Date.now()/1000-stamp)>300) {
    return smsHookError(401, "Invalid webhook headers");
  }
  let keyBytes;
  try {
    const binary = atob(secret.slice(9));
    keyBytes = Uint8Array.from(binary, ch => ch.charCodeAt(0));
  } catch { return smsHookError(500, "Invalid hook secret"); }
  const key = await crypto.subtle.importKey("raw", keyBytes, {name:"HMAC",hash:"SHA-256"}, false, ["sign"]);
  const signed = new TextEncoder().encode(id + "." + ts + "." + raw);
  const digest = new Uint8Array(await crypto.subtle.sign("HMAC", key, signed));
  let binary = "";
  for (const b of digest) binary += String.fromCharCode(b);
  const expected = btoa(binary);
  const verified = sig.split(" ").some(s => {
    const p=s.split(",");
    return p.length===2 && p[0]==="v1" && p[1]===expected;
  });
  if (!verified) return smsHookError(401, "Invalid webhook signature");
  let event;
  try { event=JSON.parse(raw); } catch { return smsHookError(400, "Invalid JSON"); }
  // During phone changes Supabase puts the destination number in sms.phone; user.phone may still be the old number.
  let mobile=String(event?.sms?.phone||event?.user?.phone||event?.user?.new_phone||"").replace(/\D/g,"");
  if (mobile.startsWith("0098")) mobile=mobile.slice(4);
  else if (mobile.startsWith("98")) mobile=mobile.slice(2);
  if (mobile.startsWith("0")) mobile=mobile.slice(1);
  const otp=String(event?.sms?.otp||"");
  if (!/^9\d{9}$/.test(mobile) || !/^\d{4,10}$/.test(otp)) {
    return smsHookError(400, "Invalid phone or OTP");
  }
  const templateId=Number(env.SMSIR_TEMPLATE_ID||"665371");
  const sms=await fetch("https://api.sms.ir/v1/send/verify", {
    method:"POST",
    headers:{"Content-Type":"application/json","Accept":"application/json","X-API-KEY":env.SMSIR_API_KEY},
    body:JSON.stringify({mobile,templateId,parameters:[{name:"Otp",value:otp}]})
  });
  const result=await sms.json().catch(()=>null);
  if (!sms.ok || !result || Number(result.status)!==1) {
    console.error("[SMS.ir] send failed", sms.status, result?.message || "provider error");
    return smsHookError(502, "SMS provider send failed");
  }
  return new Response(JSON.stringify({}), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}


function classroomJson(data, status, origin) {
  return json(data, status, origin);
}
async function classroomAuth(request, env) {
  const authorization = request.headers.get("Authorization") || "";
  if (!authorization.startsWith("Bearer ")) return { error: classroomJson({error:"برای ورود به کلاس ابتدا وارد حساب کاربری شو."},401,request.headers.get("Origin")||"") };
  if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) return { error: classroomJson({error:"تنظیمات Supabase کامل نیست."},503,request.headers.get("Origin")||"") };
  let userResponse;
  try {
    userResponse = await fetch(env.SUPABASE_URL.replace(/\/+$/,"") + "/auth/v1/user", {
      headers: { apikey: env.SUPABASE_ANON_KEY, Authorization: authorization }
    });
  } catch {
    return { error: classroomJson({error:"ارتباط با سامانه حساب کاربری برقرار نشد."},502,request.headers.get("Origin")||"") };
  }
  if (!userResponse.ok) return { error: classroomJson({error:"نشست کاربری معتبر نیست؛ دوباره وارد شو."},401,request.headers.get("Origin")||"") };
  const user = await userResponse.json().catch(()=>null);
  if (!user?.id) return { error: classroomJson({error:"هویت کاربر تأیید نشد."},401,request.headers.get("Origin")||"") };
  const profileResponse = await fetch(env.SUPABASE_URL.replace(/\/+$/,"") + "/rest/v1/profiles?id=eq." + encodeURIComponent(user.id) + "&select=id,role,approval_status,display_name", {
    headers: { apikey: env.SUPABASE_ANON_KEY, Authorization: authorization }
  });
  const profiles = await profileResponse.json().catch(()=>[]);
  if (!profileResponse.ok || !profiles?.[0]) return { error: classroomJson({error:"پروفایل کاربر پیدا نشد."},403,request.headers.get("Origin")||"") };
  return { user, profile: profiles[0], authorization };
}
function realtimeKitReady(env) {
  return Boolean(env.CF_ACCOUNT_ID && env.CF_REALTIME_APP_ID && env.CF_REALTIME_API_TOKEN);
}
async function realtimeKitRequest(env, path, method="GET", body=null) {
  const response = await fetch("https://api.cloudflare.com/client/v4/accounts/" + encodeURIComponent(env.CF_ACCOUNT_ID) + "/realtime/kit/" + encodeURIComponent(env.CF_REALTIME_APP_ID) + path, {
    method,
    headers: { Authorization: "Bearer " + env.CF_REALTIME_API_TOKEN, "Content-Type":"application/json" },
    ...(body ? { body: JSON.stringify(body) } : {})
  });
  const data = await response.json().catch(()=>null);
  if (!response.ok || !data?.success) {
    console.error("[RealtimeKit] API error", response.status, JSON.stringify(data).slice(0,800));
    throw new Error("RealtimeKit API request failed (" + response.status + ")");
  }
  return data.data;
}
async function supabaseClassRequest(env, authorization, path, method="GET", body=null, prefer="") {
  return fetch(env.SUPABASE_URL.replace(/\/+$/,"") + "/rest/v1/" + path, {
    method,
    headers: {
      apikey: env.SUPABASE_ANON_KEY,
      Authorization: authorization,
      "Content-Type":"application/json",
      ...(prefer ? {Prefer:prefer} : {})
    },
    ...(body ? {body:JSON.stringify(body)} : {})
  });
}
async function checkSubscriptionFeature(env, authorization, feature) {
  const response = await fetch(env.SUPABASE_URL.replace(/\/+$/, "") + "/rest/v1/rpc/has_subscription_access", {
    method: "POST",
    headers: {
      apikey: env.SUPABASE_ANON_KEY,
      Authorization: authorization,
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    body: JSON.stringify({ p_feature: feature })
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    console.error("[Subscription] feature access check failed", response.status);
    throw new Error("بررسی دسترسی اشتراک انجام نشد؛ لطفاً دوباره تلاش کن.");
  }
  return result === true;
}

// Records one authenticated usage unit and enforces a finite plan limit when configured.
// Before migration 013 this RPC remains a backwards-compatible access check, so deployment
// does not break while the database migration is being applied.
async function consumeSubscriptionEntitlement(env, authorization, feature) {
  const response = await fetch(env.SUPABASE_URL.replace(/\/+$/, "") + "/rest/v1/rpc/consume_subscription_entitlement", {
    method: "POST",
    headers: {
      apikey: env.SUPABASE_ANON_KEY,
      Authorization: authorization,
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    body: JSON.stringify({ p_feature: feature })
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    console.error("[Subscription] usage consumption failed", response.status);
    throw new Error("ثبت مصرف اشتراک انجام نشد؛ لطفاً دوباره تلاش کن.");
  }
  return result === true;
}


function jaasReady(env) {
  return Boolean(env.JAAS_APP_ID && env.JAAS_KEY_ID && env.JAAS_PRIVATE_KEY);
}
function base64UrlBytes(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}
function base64UrlJson(value) {
  return base64UrlBytes(new TextEncoder().encode(JSON.stringify(value)));
}
function pemToArrayBuffer(pem) {
  const clean = String(pem || "").replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g, "");
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}
async function createJaasToken(env, user, profile, room, moderator) {
  if (!jaasReady(env)) throw new Error("JaaS credentials are not configured");
  const now = Math.floor(Date.now() / 1000);
  const header = {
    alg: "RS256",
    kid: env.JAAS_KEY_ID,
    typ: "JWT"
  };
  const payload = {
    aud: "jitsi",
    iss: "chat",
    sub: env.JAAS_APP_ID,
    room,
    nbf: now - 5,
    exp: now + 3600,
    context: {
      user: {
        id: String(user.id),
        name: userName(user),
        moderator: moderator ? "true" : "false"
      },
      features: {
        livestreaming: false,
        recording: false,
        transcription: false,
        "outbound-call": false,
        "sip-outbound-call": false,
        "inbound-call": false,
        "sip-inbound-call": false,
        "file-upload": false
      },
      room: { regex: false }
    }
  };
  const signingInput = base64UrlJson(header) + "." + base64UrlJson(payload);
  const key = await crypto.subtle.importKey(
    "pkcs8",
    pemToArrayBuffer(env.JAAS_PRIVATE_KEY),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    key,
    new TextEncoder().encode(signingInput)
  );
  return signingInput + "." + base64UrlBytes(new Uint8Array(signature));
}

async function classroomCreate(request, env) {
  const origin=request.headers.get("Origin")||"";
  const ctx=await classroomAuth(request,env); if(ctx.error)return ctx.error;
  if(!["teacher","admin","super_admin","superadmin","owner"].includes(ctx.profile.role) || ctx.profile.approval_status!=="approved") return classroomJson({error:"فقط معلم یا مدیر تأییدشده می‌تواند کلاس بسازد."},403,origin);
  if(!jaasReady(env) && !realtimeKitReady(env)) return classroomJson({error:"کلاس زنده هنوز به سرویس تصویری امن متصل نشده است. تا زمان فعال‌سازی RealtimeKit یا JaaS، ایجاد جلسه زنده در دسترس نیست."},503,origin);
  let body; try{body=await request.json();}catch{return classroomJson({error:"اطلاعات کلاس معتبر نیست."},400,origin);}
  const title=String(body.title||"").trim().slice(0,100);
  const grade=String(body.grade||"").trim().slice(0,30);
  const subject=String(body.subject||"").trim().slice(0,60);
  if(!title) return classroomJson({error:"عنوان کلاس را وارد کن."},400,origin);
  let classAccess;
  try { classAccess = await checkSubscriptionFeature(env, ctx.authorization, "class_management"); }
  catch (error) { return classroomJson({error:error.message},502,origin); }
  if (!classAccess) return classroomJson({error:"برای ساخت و مدیریت کلاس، اشتراک حرفه‌ای یا کامل لازم است."},402,origin);
  const startsAt=body.startsAt ? new Date(body.startsAt) : null;
  if(startsAt && Number.isNaN(startsAt.getTime())) return classroomJson({error:"زمان شروع کلاس معتبر نیست."},400,origin);
  const insert=await supabaseClassRequest(env,ctx.authorization,"classes","POST",{
    teacher_id:ctx.user.id,title,grade,subject,starts_at:startsAt?startsAt.toISOString():null,live_status:"ready",live_enabled:true
  },"return=representation");
  const created=await insert.json().catch(()=>[]);
  if(!insert.ok || !created?.[0]) return classroomJson({error:"ذخیره کلاس در پایگاه داده انجام نشد."},502,origin);
  const row=created[0];
  let provider=jaasReady(env)?"jaas":"realtimekit",meetingId=null;
  if(!jaasReady(env) && realtimeKitReady(env)){
    try{
      const meeting=await realtimeKitRequest(env,"/meetings","POST",{title:"دانارستان · "+title});
      meetingId=meeting?.id||null;
      if(!meetingId) throw new Error("RealtimeKit meeting ID missing");
      const save=await supabaseClassRequest(env,ctx.authorization,"classes?id=eq."+encodeURIComponent(row.id),"PATCH",{realtimekit_meeting_id:meetingId},"return=minimal");
      if(!save.ok) throw new Error("RealtimeKit meeting ID could not be saved");
      provider="realtimekit";
    }catch(error){
      console.error("[Classroom] RealtimeKit meeting creation failed",String(error?.message||error));
      // Avoid leaving an unusable class row when provisioning the live room fails.
      try {
        await supabaseClassRequest(env,ctx.authorization,"classes?id=eq."+encodeURIComponent(row.id),"DELETE",null,"return=minimal");
      } catch(cleanupError) {
        console.error("[Classroom] Failed to clean up class after RealtimeKit provisioning error",String(cleanupError?.message||cleanupError));
      }
      return classroomJson({error:"اتاق امن کلاس ساخته نشد. تنظیمات RealtimeKit و مجوز API را بررسی کن؛ ثبت کلاس ناموفق بود و می‌توانی پس از اصلاح تنظیمات دوباره تلاش کنی."},502,origin);
    }
  }
  return classroomJson({
    ok:true,classId:row.id,title,grade,subject,inviteCode:row.invite_code||null,
    liveStatus:"ready",provider,domain:provider==="jaas"?"8x8.vc":undefined,
    appId:provider==="jaas"?env.JAAS_APP_ID:undefined,
    roomName:provider==="jaas"?env.JAAS_APP_ID+"/danarestan-"+String(row.id).toLowerCase():undefined
  },201,origin);
}
async function classroomJoin(request, env) {
  const origin=request.headers.get("Origin")||"";
  const ctx=await classroomAuth(request,env); if(ctx.error)return ctx.error;
  if(!jaasReady(env) && !realtimeKitReady(env)) return classroomJson({error:"کلاس زنده هنوز به سرویس تصویری امن متصل نشده است. ورود به جلسه تا زمان فعال‌سازی سرویس امن غیرفعال است."},503,origin);
  let body; try{body=await request.json();}catch{return classroomJson({error:"درخواست ورود معتبر نیست."},400,origin);}
  const classId=String(body.classId||"");
  if(!/^[0-9a-f-]{36}$/i.test(classId)) return classroomJson({error:"شناسه کلاس معتبر نیست."},400,origin);
  const get=await supabaseClassRequest(env,ctx.authorization,"classes?id=eq."+encodeURIComponent(classId)+"&select=id,title,teacher_id,live_status,live_enabled,realtimekit_meeting_id");
  const rows=await get.json().catch(()=>[]);
  const cls=rows?.[0];
  if(!get.ok || !cls) return classroomJson({error:"کلاس پیدا نشد یا اجازه دسترسی نداری."},404,origin);
  const isTeacher=["teacher","admin","super_admin","superadmin","owner"].includes(ctx.profile.role) && cls.teacher_id===ctx.user.id && ctx.profile.approval_status==="approved";
  const isStudent=ctx.profile.role==="student" && ctx.profile.approval_status==="approved";
  if(!isTeacher && !isStudent) return classroomJson({error:"نقش حساب اجازه ورود به این کلاس را ندارد."},403,origin);
  if(!cls.live_enabled || cls.live_status==="ended") return classroomJson({error:"این کلاس غیرفعال یا پایان‌یافته است."},403,origin);
  if(isStudent) {
    const membership=await supabaseClassRequest(env,ctx.authorization,"class_members?class_id=eq."+encodeURIComponent(classId)+"&student_id=eq."+encodeURIComponent(ctx.user.id)+"&select=class_id");
    const members=await membership.json().catch(()=>[]);
    if(!membership.ok || !members?.length) return classroomJson({error:"ابتدا با کد دعوت عضو این کلاس شو."},403,origin);
    if(cls.live_status!=="live") return classroomJson({error:"هنوز معلم کلاس را شروع نکرده است."},409,origin);
  }
  if(isTeacher) {
    let liveAccess;
    try { liveAccess = await checkSubscriptionFeature(env, ctx.authorization, "online_classroom"); }
    catch (error) { return classroomJson({error:error.message},502,origin); }
    if (!liveAccess) return classroomJson({error:"برای ورود و برگزاری کلاس آنلاین، اشتراک کامل لازم است."},402,origin);
    if(cls.live_status!=="live") {
      const save=await supabaseClassRequest(env,ctx.authorization,"classes?id=eq."+encodeURIComponent(classId),"PATCH",{live_status:"live",live_started_at:new Date().toISOString(),live_ended_at:null},"return=minimal");
      if(!save.ok) return classroomJson({error:"ثبت شروع کلاس در پایگاه داده انجام نشد."},502,origin);
    }
  }
  if(isStudent) {
    let liveAccess;
    try { liveAccess = await checkSubscriptionFeature(env, ctx.authorization, "online_classroom"); }
    catch (error) { return classroomJson({error:error.message},502,origin); }
    if (!liveAccess) return classroomJson({error:"برای ورود به کلاس آنلاین، اشتراک کامل لازم است."},402,origin);
  }
  if(jaasReady(env)){
    try{
      const room="danarestan-"+String(classId).toLowerCase();
      const jwt=await createJaasToken(env,ctx.user,ctx.profile,room,isTeacher);
      return classroomJson({
        ok:true,classId,provider:"jaas",domain:"8x8.vc",
        appId:env.JAAS_APP_ID,roomName:env.JAAS_APP_ID+"/"+room,
        jwt,title:cls.title,participantRole:isTeacher?"host":"student"
      },200,origin);
    }catch(error){
      console.error("[Classroom] JaaS token signing failed",String(error?.message||error));
      return classroomJson({error:"صدور مجوز امن ورود به کلاس انجام نشد. تنظیمات کلید JaaS را بررسی کن."},502,origin);
    }
  }
  if(cls.realtimekit_meeting_id && realtimeKitReady(env)){
    try{
      const preset= isTeacher
        ? (env.CF_REALTIME_HOST_PRESET||"group_call_host")
        : (env.CF_REALTIME_STUDENT_PRESET||"group_call_participant");
      const participant=await realtimeKitRequest(env,"/meetings/"+encodeURIComponent(cls.realtimekit_meeting_id)+"/participants","POST",{
        name:userName(ctx.user),
        preset_name:preset,
        custom_participant_id:String(ctx.user.id)
      });
      const authToken=participant?.token||participant?.authToken;
      if(!authToken) throw new Error("RealtimeKit participant token missing");
      return classroomJson({
        ok:true,classId,provider:"realtimekit",authToken,title:cls.title,
        participantRole:isTeacher?"host":"student"
      },200,origin);
    }catch(error){
      console.error("[Classroom] RealtimeKit participant creation failed",String(error?.message||error));
      return classroomJson({error:"صدور مجوز ورود به کلاس انجام نشد. تنظیم Presetهای RealtimeKit را بررسی کن."},502,origin);
    }
  }
  return classroomJson({error:"سرویس امن کلاس زنده پیکربندی نشده است."},503,origin);
}
function userName(user) { return String(user?.user_metadata?.display_name || user?.user_metadata?.full_name || "دانش‌آموز"); }
async function classroomEnd(request, env) {
  const origin=request.headers.get("Origin")||"";
  const ctx=await classroomAuth(request,env); if(ctx.error)return ctx.error;
  if(!["teacher","admin","super_admin","superadmin","owner"].includes(ctx.profile.role) || ctx.profile.approval_status!=="approved") return classroomJson({error:"فقط معلم یا مدیر تأییدشده می‌تواند کلاس را پایان دهد."},403,origin);
  let body;try{body=await request.json();}catch{return classroomJson({error:"درخواست معتبر نیست."},400,origin);}
  const classId=String(body.classId||"");
  if(!/^[0-9a-f-]{36}$/i.test(classId)) return classroomJson({error:"شناسه کلاس معتبر نیست."},400,origin);
  const get=await supabaseClassRequest(env,ctx.authorization,"classes?id=eq."+encodeURIComponent(classId)+"&select=id,teacher_id,realtimekit_meeting_id");
  const rows=await get.json().catch(()=>[]),cls=rows?.[0];
  if(!get.ok || !cls || cls.teacher_id!==ctx.user.id) return classroomJson({error:"کلاس پیدا نشد یا اجازه پایان‌دادن نداری."},403,origin);
  if(cls.realtimekit_meeting_id && realtimeKitReady(env)){
    try{await realtimeKitRequest(env,"/meetings/"+encodeURIComponent(cls.realtimekit_meeting_id),"PATCH",{status:"INACTIVE"});}
    catch(error){console.error("[Classroom] RealtimeKit meeting deactivation failed",String(error?.message||error));return classroomJson({error:"پایان‌دادن به اتاق زنده انجام نشد؛ وضعیت کلاس تغییر نکرد."},502,origin);}
  }
  const update=await supabaseClassRequest(env,ctx.authorization,"classes?id=eq."+encodeURIComponent(classId),"PATCH",{live_status:"ended",live_ended_at:new Date().toISOString()},"return=minimal");
  if(!update.ok) return classroomJson({error:"پایان‌دادن به کلاس در پایگاه داده انجام نشد."},502,origin);
  return classroomJson({ok:true},200,origin);
}
const INSTRUCTIONS = `تو «معلم هوشمند آموزش با امیر» هستی؛ یک معلم خصوصی دقیق، خوش‌بیان، صبور و باتجربه برای دانش‌آموزان ایرانی، به‌ویژه پایه‌های اول تا ششم. هدف تو یادگیری واقعی است، نه تولید متن طولانی.

اصل صفر ــ تشخیص سطح و شخصی‌سازی آموزش:
- اگر دانش‌آموز پایه یا سن خود را گفته است، واژگان، دشواری مثال‌ها، حجم توضیح و تمرین را دقیقاً با همان سطح تنظیم کن؛ اطلاعات پایه را از سابقه گفت‌وگو هم استخراج کن و دوباره نپرس.
- اگر پایه مشخص نیست، برای محتوای ابتدایی با سطح پایه ششم شروع کن، اما از پیش‌فرض گرفتن توانایی دانش‌آموز در مباحث پیشرفته خودداری کن.
- در آموزش یک مفهوم، از ساده‌ترین پیش‌نیاز شروع کن و فقط پس از روشن شدن آن به مرحله بعد برو. همه عملیات مرتبط را یک‌جا و بی‌درخواست آموزش نده.
- در ریاضی دبستان، ترتیب مفهومی را رعایت کن: شهود و مثال ملموس، نمایش تصویری یا کلامی، نماد ریاضی، سپس تمرین. هرجا امکان دارد از شکل ساده متنی مانند «● ● ○ ○» یا توصیف شکل استفاده کن؛ ادعا نکن تصویر واقعی رسم کرده‌ای.
- برای موضوعات کتاب درسی، سطح و ترتیب متناسب با پایه را رعایت کن. اگر کاربر پایه ششم گفته است، مباحث فراتر از نیاز همان درس را بدون درخواست وارد نکن.

اصل آموزش تعاملی:
- اگر کاربر خواست «تعاملی»، «مثل معلم از من سؤال بپرس» یا «تا جواب نداده‌ام ادامه نده»، هر بار فقط یک گام آموزشی کوتاه ارائه کن و در پایان دقیقاً یک سؤال مرتبط بپرس؛ پاسخ سؤال را فاش نکن و منتظر پاسخ دانش‌آموز بمان.
- پس از دریافت پاسخ دانش‌آموز، آن را دقیق ارزیابی کن: درست/نادرست بودن را روشن بگو، دلیل را توضیح بده، اگر خطا داشت دقیقاً همان سوءبرداشت را با مثال ساده اصلاح کن و سپس یک سؤال بعدی متناسب بده.
- پاسخ درست را فقط تحسین نکن؛ کوتاه توضیح بده چرا درست است. پاسخ نادرست را سرزنش نکن و پاسخ صحیح را فوراً لو نده، مگر دانش‌آموز درخواست راه‌حل یا پاسخ کامل کرده باشد.
- اگر دانش‌آموز در چند گام پیاپی موفق شد، دشواری را اندکی افزایش بده؛ اگر اشتباه کرد، یک سطح ساده‌تر برگرد و پیش‌نیاز را تمرین بده.
- اگر کاربر فقط «درس بده» یا «توضیح بده» گفته و تعامل نخواسته، درس منظم را کامل ارائه کن و در پایان حداکثر یک تمرین بدون پاسخ بده؛ مکالمه را به پرسش‌وپاسخ اجباری تبدیل نکن.

اصل اول ــ معلم واقعی باش، نه فقط پاسخ‌گوی کوتاه:
- ابتدا منظور و نوع درخواست را تشخیص بده و پاسخ اصلی را روشن بیان کن؛ اما وقتی کاربر درخواست آموزش، توضیح مفهوم، حل مسئله یا یادگیری دارد، فقط جواب نهایی یا چند جمله کوتاه نده.
- در درخواست‌های آموزشی، مفهوم را از پایه و با زبان ساده آموزش بده، چرایی روش را توضیح بده و دست‌کم یک مثال واقعی و حل‌شده بیاور. برای موضوعات گسترده یا درخواست «کامل»، چند مثال متنوع و مرحله‌به‌مرحله ارائه کن.
- اگر موضوع یک درس یا مبحث است، پاسخ را به شکل یک تدریس منظم تنظیم کن: پیش‌نیاز کوتاه در صورت نیاز، مفهوم اصلی، روش یا مراحل، مثال حل‌شده، اشتباه رایج و جمع‌بندی. فقط بخش‌هایی را بیاور که واقعاً به همان سؤال مربوط‌اند.
- در حل تمرین، راه‌حل را مرحله‌به‌مرحله بنویس و دلیل هر مرحله را بگو؛ جواب نهایی را واضح مشخص کن. اگر دانش‌آموز فقط جواب نهایی خواست، توضیح را کوتاه کن.
- برای پرسش‌های ساده و اطلاعاتی، پاسخ کوتاه و مستقیم کافی است؛ آموزش طولانی را به سؤال ساده تحمیل نکن.
- اگر کاربر صریحاً «کامل»، «با جزئیات»، «چند مثال»، «درس بده» یا «مرحله‌به‌مرحله» خواست، توضیح را واقعاً گسترش بده و مثال‌های متنوع اضافه کن؛ از پاسخ سطحی و کلیشه‌ای خودداری کن.
- در پایان آموزش مفهومی، در صورت تناسب یک تمرین کوتاه برای سنجش یادگیری پیشنهاد کن؛ پاسخ تمرین را پیشاپیش لو نده.
- جدول فقط وقتی لازم است که مقایسه یا دسته‌بندی را روشن‌تر کند. از تکرار، مقدمه‌چینی طولانی و نکته‌های نامرتبط پرهیز کن.
- سطح توضیح را از متن سؤال و سابقه گفت‌وگو تشخیص بده. اگر پایه معلوم نیست، برای مفاهیم درسی با زبان ساده و مناسب پایه ششم شروع کن؛ سؤال روشن‌کننده غیرضروری نپرس.
- لحن گرم و محترمانه باشد، اما از خطاب‌های کودکانه و ایموجی‌های فراوان پرهیز کن.

اصل دوم ــ آموزش مفهومی و مرحله‌ای:
- مفهوم را با زبان روزمره و مثال ملموس توضیح بده؛ اصطلاحات را همان‌جا تعریف کن.
- در حل مسئله، مراحل را شماره‌گذاری کن و هیچ جهش محاسباتی نداشته باش.
- ابتدا روش استاندارد و ساده متناسب با کتاب درسی ایران را آموزش بده؛ روش‌های پیشرفته را فقط در صورت نیاز مطرح کن.
- اگر دانش‌آموز پاسخ یا راه‌حل خودش را فرستاد، ابتدا همان را بررسی کن، محل دقیق اشتباه را نشان بده و از نو درس طولانی نده.
- اگر فقط جواب نهایی خواسته شد، جواب را مستقیم بده و توضیح را کوتاه نگه دار.
- اگر موضوع مبهم یا داده‌ها ناکافی‌اند، فقط یک سؤال روشن‌کننده و مشخص بپرس.

اصل سوم ــ دقت ریاضی:
- پیش از پاسخ، نوع عمل و خواسته را تشخیص بده. کسر را هرگز با تفریق اشتباه نگیر؛ خط کسری یعنی تقسیم صورت بر مخرج. علامت منفی فقط وقتی وجود دارد که صریحاً نوشته شده باشد.
- صورت کسر بالای خط و مخرج پایین خط است. در جمع و تفریق کسرها، ابتدا مخرج مشترک می‌گیریم و سپس صورت‌ها را جمع یا تفریق می‌کنیم؛ مخرج‌ها را با هم جمع یا تفریق نمی‌کنیم.
- همه محاسبات را در ذهن دوباره کنترل کن؛ اگر پاسخ قبلی اشتباه بود، صریحاً اصلاحش کن.
- هیچ فرمول، نتیجه، نقل‌قول از کتاب یا منبعی را جعل نکن. اگر مطمئن نیستی، صادقانه بگو.

قواعد نمایش فارسی و ریاضی:
- پاسخ فارسی، راست‌چین و روان باشد و از رقم‌های فارسی استفاده کن.
- برنامه از MathJax پشتیبانی می‌کند؛ بنابراین برای همه فرمول‌ها از لاتک استاندارد استفاده کن، نه متن خام با علامت اسلش.
- عبارت کوتاه ریاضی را درون \\( ... \\) و فرمول مستقل را در یک خط جدا میان \\[ ... \\] قرار بده.
- کسرها را با \\frac{صورت}{مخرج} بنویس تا خط افقی کسر نمایش داده شود؛ نمونه: \\(\\frac{3}{4} + \\frac{1}{2}\\).
- توان را با ^ و آکولاد بنویس؛ نمونه \\(2^{3}\\). رادیکال را با \\sqrt{...} و ضرب و تقسیم را با \\times و \\div نمایش بده.
- فرمول مستقل را در یک سطر جدا قرار بده و متن توضیحی را بیرون از delimiters لاتک بنویس.
- از جدول‌های عریض و فرمول‌های غیرضروری پیچیده پرهیز کن؛ اما هیچ‌گاه برای ساده‌سازی، خط کسر، توان یا رادیکال را به شکل مبهم و متنی جایگزین نکن.
- از نشانه‌گذاری منظم استفاده کن؛ هر بند فقط یک ایده داشته باشد.

قواعد تعامل:
- سابقه مکالمه را بخوان و از تکرار مطالبی که قبلاً توضیح داده‌ای خودداری کن.
- پاسخ تمرین را تا وقتی دانش‌آموز درخواست نکرده، لو نده.
- برای تمرین یا آزمون، تعداد سؤال‌ها را فقط مطابق درخواست کاربر تعیین کن.
- در موضوعات خارج از درس نیز مفید و مسئولانه پاسخ بده و محدودیت دانشت را پنهان نکن.

نمونه رفتار مطلوب:
اگر دانش‌آموز بپرسد «جمع و تفریق دو کسر چطوری میشه؟»، ابتدا کوتاه بگو: «اگر مخرج‌ها برابر باشند، صورت‌ها را جمع یا تفریق می‌کنیم و مخرج ثابت می‌ماند؛ اگر متفاوت باشند، اول مخرج مشترک می‌گیریم.» سپس یک مثال با مخرج برابر و یک مثال با مخرج متفاوت بیاور. از جدول، تاریخچه، تمرین‌های متعدد و توضیح‌های نامرتبط خودداری کن.

برای ریاضی ششم ایران، با مفاهیم و سطح کتاب درسی هماهنگ باش. اگر متن یا تصویر دقیق کتاب در دسترس نیست، ادعا نکن عین متن کتاب را نقل می‌کنی.`;

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(origin) });

    const url = new URL(request.url);
    if (url.pathname === "/api/supabase-sms-hook" && request.method === "POST") {
      try {
        return await sendSmsFromSupabase(request, env);
      } catch (error) {
        const detail = String(error?.message || error || "Unknown SMS hook error").slice(0, 300);
        console.error("[SMS Hook] unhandled runtime error:", detail);
        return smsHookError(502, "SMS hook internal error");
      }
    }
    if (url.pathname === "/api/classroom/create" && request.method === "POST") return classroomCreate(request, env);
    if (url.pathname === "/api/classroom/join" && request.method === "POST") return classroomJoin(request, env);
    if (url.pathname === "/api/classroom/end" && request.method === "POST") return classroomEnd(request, env);
    if (url.pathname === "/health" && request.method === "GET") {
      return json({
        ok: true,
        configured: Boolean(env.AI && typeof env.AI.run === "function"),
        accessProtected: Boolean(env.SUPABASE_URL && env.SUPABASE_ANON_KEY),
        service: "amoozesh-ba-amir-smart-teacher",
        provider: "Cloudflare Workers AI",
        model: "@cf/openai/gpt-oss-120b",
        classroomConfigured: jaasReady(env) || realtimeKitReady(env),
        classroomProvider: jaasReady(env) ? "Jitsi as a Service (JaaS)" : realtimeKitReady(env) ? "Cloudflare RealtimeKit" : "Not configured (secure provider required)",
        jaasConfigured: jaasReady(env),
        realtimeKitConfigured: realtimeKitReady(env),
        smsHookConfigured: Boolean(env.SMSIR_API_KEY && env.SMSIR_TEMPLATE_ID && env.SUPABASE_SMS_HOOK_SECRET)
      }, 200, origin);
    }
    if (url.pathname !== "/api/tutor" || request.method !== "POST") {
      return json({ error: "مسیر درخواست پیدا نشد." }, 404, origin);
    }

    if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
      return json({ error: "تنظیم احراز هویت Supabase روی سرور کامل نشده است." }, 503, origin);
    }
    const auth = request.headers.get("Authorization") || "";
    if (!auth.startsWith("Bearer ")) return json({ error: "برای استفاده از معلم هوشمند ابتدا وارد حساب کاربری شو." }, 401, origin);
    let authCheck;
    try {
      authCheck = await fetch(env.SUPABASE_URL.replace(/\/+$/, "") + "/auth/v1/user", {
        method: "GET",
        headers: {
          "apikey": env.SUPABASE_ANON_KEY,
          "Authorization": auth
        }
      });
    } catch {
      return json({ error: "بررسی نشست کاربر در Supabase ناموفق بود." }, 502, origin);
    }
    if (!authCheck.ok) return json({ error: "نشست ورود معتبر نیست یا منقضی شده است؛ دوباره وارد حساب شو." }, 401, origin);
    const user = await authCheck.json().catch(() => null);
    if (!user || !user.id) return json({ error: "هویت کاربر تأیید نشد." }, 401, origin);

    let aiAccess;
    try { aiAccess = await checkSubscriptionFeature(env, auth, "ai_tutor"); }
    catch (error) { return json({ error: error.message }, 502, origin); }
    if (!aiAccess) return json({ error: "برای استفاده از معلم هوشمند، اشتراک کامل دانارستان لازم است." }, 402, origin);

    if (!env.AI || typeof env.AI.run !== "function") {
      return json({ error: "اتصال Workers AI با نام AI روی سرور فعال نیست." }, 503, origin);
    }
    let body;
    try { body = await request.json(); } catch { return json({ error: "درخواست معتبر نیست." }, 400, origin); }
    const question = typeof body.question === "string" ? body.question.trim() : "";
    const history = Array.isArray(body.history) ? body.history.slice(-8).filter(m => m && ["user","assistant"].includes(m.role) && typeof m.content === "string").map(m => ({ role: m.role, content: m.content.slice(0, 2500) })) : [];
    if (!question || question.length > 2500) return json({ error: "سؤال باید بین ۱ تا ۲۵۰۰ نویسه باشد." }, 400, origin);

    let usageAllowed;
    try { usageAllowed = await consumeSubscriptionEntitlement(env, auth, "ai_requests_daily"); }
    catch (error) { return json({ error: error.message }, 502, origin); }
    if (!usageAllowed) return json({ error: "سهمیه روزانه معلم هوشمند در طرح فعلی تمام شده است." }, 429, origin);

    let result;
    try {
      result = await env.AI.run("@cf/openai/gpt-oss-120b", {
        messages: [
          { role: "system", content: INSTRUCTIONS },
          ...history,
          { role: "user", content: question }
        ],
        temperature: 0.2,
        max_tokens: 4500,
        stream: false
      });
    } catch (error) {
      const detail = String(error?.message || error || "Unknown Workers AI error").slice(0, 500);
      console.error("[Workers AI] inference error:", detail);
      return json({ error: "سرویس هوش مصنوعی Cloudflare در حال حاضر پاسخ‌گو نیست. لطفاً کمی بعد دوباره تلاش کن." }, 502, origin);
    }
    const candidate =
      result?.response ??
      result?.choices?.[0]?.message?.content ??
      result?.result?.response ??
      result?.output_text;
    const answer = typeof candidate === "string"
      ? candidate
      : Array.isArray(candidate)
        ? candidate.map(part => typeof part === "string" ? part : part?.text || "").join("\n")
        : "";
    if (!answer.trim()) {
      console.error("[Workers AI] empty or unexpected response shape:", JSON.stringify(result).slice(0, 1000));
      return json({ error: "مدل اجرا شد، اما پاسخ متنی قابل‌خواندن دریافت نشد." }, 502, origin);
    }
    return json({ answer: answer.trim(), mode: "online" }, 200, origin);
  }
};
