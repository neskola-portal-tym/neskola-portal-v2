import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_uzivatele_role" AS ENUM('tym', 'ucitel');
  CREATE TYPE "public"."enum_kompetence_klic" AS ENUM('logicke', 'reseni', 'zodpovednost', 'uceni', 'analyticke');
  CREATE TYPE "public"."enum_dalsi_kroky_pasma_barva" AS ENUM('top', 'ok', 'mid', 'dev');
  CREATE TABLE "uzivatele_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "uzivatele" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"role" "enum_uzivatele_role" DEFAULT 'ucitel' NOT NULL,
  	"skola_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "uzivatele_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"tridy_id" integer
  );
  
  CREATE TABLE "skoly" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"kod" varchar NOT NULL,
  	"nazev" varchar NOT NULL,
  	"mesto" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "tridy" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nazev" varchar NOT NULL,
  	"skola_id" integer NOT NULL,
  	"kod" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "hraci" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"token" varchar,
  	"import_kod" varchar,
  	"prezdivka" varchar NOT NULL,
  	"verejnost" boolean DEFAULT false,
  	"skola_id" integer,
  	"trida_id" integer,
  	"sdileno_s_ucitelem" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "vysledky" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hrac_id" integer NOT NULL,
  	"datum_registrace" timestamp(3) with time zone NOT NULL,
  	"datum_dohrani" timestamp(3) with time zone,
  	"dokonceno" boolean DEFAULT false,
  	"cas_hrani_min" numeric,
  	"celkem_skore" numeric,
  	"celkem_percentil" numeric,
  	"kompetence_logicke_skore" numeric,
  	"kompetence_logicke_percentil" numeric,
  	"kompetence_reseni_skore" numeric,
  	"kompetence_reseni_percentil" numeric,
  	"kompetence_zodpovednost_skore" numeric,
  	"kompetence_zodpovednost_percentil" numeric,
  	"kompetence_uceni_skore" numeric,
  	"kompetence_uceni_percentil" numeric,
  	"kompetence_analyticke_skore" numeric,
  	"kompetence_analyticke_percentil" numeric,
  	"ukoly_vitriny" numeric,
  	"ukoly_nahrobky" numeric,
  	"ukoly_bludiste" numeric,
  	"ukoly_sochy" numeric,
  	"ukoly_okna" numeric,
  	"ukoly_svicky" numeric,
  	"ukoly_krypta" numeric,
  	"ukoly_pismena" numeric,
  	"ukoly_rytir" numeric,
  	"ukoly_parkour" numeric,
  	"ukoly_klenoty" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "kompetence_kroky" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "kompetence_odkazy" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"nazev" varchar NOT NULL,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "kompetence_pozice" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"nazev" varchar NOT NULL
  );
  
  CREATE TABLE "kompetence" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"klic" "enum_kompetence_klic" NOT NULL,
  	"nazev" varchar NOT NULL,
  	"kratce" varchar,
  	"co_meri" varchar,
  	"silna_stranka" varchar,
  	"tip" varchar,
  	"obor" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"uzivatele_id" integer,
  	"skoly_id" integer,
  	"tridy_id" integer,
  	"hraci_id" integer,
  	"vysledky_id" integer,
  	"kompetence_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"uzivatele_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "dalsi_kroky_pasma" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"od_skore" numeric NOT NULL,
  	"nazev" varchar NOT NULL,
  	"barva" "enum_dalsi_kroky_pasma_barva" NOT NULL
  );
  
  CREATE TABLE "dalsi_kroky" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"bootcamp_odkaz" varchar,
  	"text_dohrano" varchar,
  	"text_nedohrano" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "uzivatele_sessions" ADD CONSTRAINT "uzivatele_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."uzivatele"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "uzivatele" ADD CONSTRAINT "uzivatele_skola_id_skoly_id_fk" FOREIGN KEY ("skola_id") REFERENCES "public"."skoly"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "uzivatele_rels" ADD CONSTRAINT "uzivatele_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."uzivatele"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "uzivatele_rels" ADD CONSTRAINT "uzivatele_rels_tridy_fk" FOREIGN KEY ("tridy_id") REFERENCES "public"."tridy"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tridy" ADD CONSTRAINT "tridy_skola_id_skoly_id_fk" FOREIGN KEY ("skola_id") REFERENCES "public"."skoly"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "hraci" ADD CONSTRAINT "hraci_skola_id_skoly_id_fk" FOREIGN KEY ("skola_id") REFERENCES "public"."skoly"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "hraci" ADD CONSTRAINT "hraci_trida_id_tridy_id_fk" FOREIGN KEY ("trida_id") REFERENCES "public"."tridy"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "vysledky" ADD CONSTRAINT "vysledky_hrac_id_hraci_id_fk" FOREIGN KEY ("hrac_id") REFERENCES "public"."hraci"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "kompetence_kroky" ADD CONSTRAINT "kompetence_kroky_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."kompetence"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "kompetence_odkazy" ADD CONSTRAINT "kompetence_odkazy_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."kompetence"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "kompetence_pozice" ADD CONSTRAINT "kompetence_pozice_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."kompetence"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_uzivatele_fk" FOREIGN KEY ("uzivatele_id") REFERENCES "public"."uzivatele"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_skoly_fk" FOREIGN KEY ("skoly_id") REFERENCES "public"."skoly"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_tridy_fk" FOREIGN KEY ("tridy_id") REFERENCES "public"."tridy"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_hraci_fk" FOREIGN KEY ("hraci_id") REFERENCES "public"."hraci"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_vysledky_fk" FOREIGN KEY ("vysledky_id") REFERENCES "public"."vysledky"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_kompetence_fk" FOREIGN KEY ("kompetence_id") REFERENCES "public"."kompetence"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_uzivatele_fk" FOREIGN KEY ("uzivatele_id") REFERENCES "public"."uzivatele"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "dalsi_kroky_pasma" ADD CONSTRAINT "dalsi_kroky_pasma_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."dalsi_kroky"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "uzivatele_sessions_order_idx" ON "uzivatele_sessions" USING btree ("_order");
  CREATE INDEX "uzivatele_sessions_parent_id_idx" ON "uzivatele_sessions" USING btree ("_parent_id");
  CREATE INDEX "uzivatele_skola_idx" ON "uzivatele" USING btree ("skola_id");
  CREATE INDEX "uzivatele_updated_at_idx" ON "uzivatele" USING btree ("updated_at");
  CREATE INDEX "uzivatele_created_at_idx" ON "uzivatele" USING btree ("created_at");
  CREATE UNIQUE INDEX "uzivatele_email_idx" ON "uzivatele" USING btree ("email");
  CREATE INDEX "uzivatele_rels_order_idx" ON "uzivatele_rels" USING btree ("order");
  CREATE INDEX "uzivatele_rels_parent_idx" ON "uzivatele_rels" USING btree ("parent_id");
  CREATE INDEX "uzivatele_rels_path_idx" ON "uzivatele_rels" USING btree ("path");
  CREATE INDEX "uzivatele_rels_tridy_id_idx" ON "uzivatele_rels" USING btree ("tridy_id");
  CREATE UNIQUE INDEX "skoly_kod_idx" ON "skoly" USING btree ("kod");
  CREATE INDEX "skoly_updated_at_idx" ON "skoly" USING btree ("updated_at");
  CREATE INDEX "skoly_created_at_idx" ON "skoly" USING btree ("created_at");
  CREATE INDEX "tridy_skola_idx" ON "tridy" USING btree ("skola_id");
  CREATE UNIQUE INDEX "tridy_kod_idx" ON "tridy" USING btree ("kod");
  CREATE INDEX "tridy_updated_at_idx" ON "tridy" USING btree ("updated_at");
  CREATE INDEX "tridy_created_at_idx" ON "tridy" USING btree ("created_at");
  CREATE UNIQUE INDEX "hraci_token_idx" ON "hraci" USING btree ("token");
  CREATE UNIQUE INDEX "hraci_import_kod_idx" ON "hraci" USING btree ("import_kod");
  CREATE INDEX "hraci_skola_idx" ON "hraci" USING btree ("skola_id");
  CREATE INDEX "hraci_trida_idx" ON "hraci" USING btree ("trida_id");
  CREATE INDEX "hraci_updated_at_idx" ON "hraci" USING btree ("updated_at");
  CREATE INDEX "hraci_created_at_idx" ON "hraci" USING btree ("created_at");
  CREATE UNIQUE INDEX "vysledky_hrac_idx" ON "vysledky" USING btree ("hrac_id");
  CREATE INDEX "vysledky_updated_at_idx" ON "vysledky" USING btree ("updated_at");
  CREATE INDEX "vysledky_created_at_idx" ON "vysledky" USING btree ("created_at");
  CREATE INDEX "kompetence_kroky_order_idx" ON "kompetence_kroky" USING btree ("_order");
  CREATE INDEX "kompetence_kroky_parent_id_idx" ON "kompetence_kroky" USING btree ("_parent_id");
  CREATE INDEX "kompetence_odkazy_order_idx" ON "kompetence_odkazy" USING btree ("_order");
  CREATE INDEX "kompetence_odkazy_parent_id_idx" ON "kompetence_odkazy" USING btree ("_parent_id");
  CREATE INDEX "kompetence_pozice_order_idx" ON "kompetence_pozice" USING btree ("_order");
  CREATE INDEX "kompetence_pozice_parent_id_idx" ON "kompetence_pozice" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "kompetence_klic_idx" ON "kompetence" USING btree ("klic");
  CREATE INDEX "kompetence_updated_at_idx" ON "kompetence" USING btree ("updated_at");
  CREATE INDEX "kompetence_created_at_idx" ON "kompetence" USING btree ("created_at");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_uzivatele_id_idx" ON "payload_locked_documents_rels" USING btree ("uzivatele_id");
  CREATE INDEX "payload_locked_documents_rels_skoly_id_idx" ON "payload_locked_documents_rels" USING btree ("skoly_id");
  CREATE INDEX "payload_locked_documents_rels_tridy_id_idx" ON "payload_locked_documents_rels" USING btree ("tridy_id");
  CREATE INDEX "payload_locked_documents_rels_hraci_id_idx" ON "payload_locked_documents_rels" USING btree ("hraci_id");
  CREATE INDEX "payload_locked_documents_rels_vysledky_id_idx" ON "payload_locked_documents_rels" USING btree ("vysledky_id");
  CREATE INDEX "payload_locked_documents_rels_kompetence_id_idx" ON "payload_locked_documents_rels" USING btree ("kompetence_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_uzivatele_id_idx" ON "payload_preferences_rels" USING btree ("uzivatele_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "dalsi_kroky_pasma_order_idx" ON "dalsi_kroky_pasma" USING btree ("_order");
  CREATE INDEX "dalsi_kroky_pasma_parent_id_idx" ON "dalsi_kroky_pasma" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "uzivatele_sessions" CASCADE;
  DROP TABLE "uzivatele" CASCADE;
  DROP TABLE "uzivatele_rels" CASCADE;
  DROP TABLE "skoly" CASCADE;
  DROP TABLE "tridy" CASCADE;
  DROP TABLE "hraci" CASCADE;
  DROP TABLE "vysledky" CASCADE;
  DROP TABLE "kompetence_kroky" CASCADE;
  DROP TABLE "kompetence_odkazy" CASCADE;
  DROP TABLE "kompetence_pozice" CASCADE;
  DROP TABLE "kompetence" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "dalsi_kroky_pasma" CASCADE;
  DROP TABLE "dalsi_kroky" CASCADE;
  DROP TYPE "public"."enum_uzivatele_role";
  DROP TYPE "public"."enum_kompetence_klic";
  DROP TYPE "public"."enum_dalsi_kroky_pasma_barva";`)
}
