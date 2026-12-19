
import os
import joblib
from pydantic import BaseModel, Field

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from Bio.Align import PairwiseAligner
from Bio import SeqIO
from collections import Counter
from itertools import combinations
import io

app = FastAPI(
    title="WILDEDGE API",
    description="Conservation Genomics and Genetic Rescue Intelligence Platform",
    version="1.1.0"
)

# Allow React frontend to communicate with Python backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "project": "WILDEDGE",
        "message": "Welcome to WildEdge API",
        "status": "running"
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "project": "WILDEDGE",
        "backend": "Python FastAPI",
        "message": "Backend is connected and ready"
    }


@app.get("/api/dashboard")
def dashboard():
    return {
        "project": "WILDEDGE",
        "modules": [
            "Conservation Dashboard",
            "Species Explorer",
            "Genome Comparison",
            "Population Genetic Diversity",
            "Genetic Safety Review",
            "Population Simulator",
            "Habitat Intelligence",
            "Research Reports"
        ],
        "status": "operational"
    }


# Existing single-sequence FASTA reader
def read_fasta(file_content, filename):
    try:
        text = file_content.decode("utf-8")
        records = list(SeqIO.parse(io.StringIO(text), "fasta"))

        if len(records) != 1:
            raise HTTPException(
                status_code=400,
                detail=f"{filename}: Upload exactly one FASTA sequence."
            )

        sequence = str(records[0].seq).upper()

        if not sequence:
            raise HTTPException(
                status_code=400,
                detail=f"{filename}: The sequence is empty."
            )

        allowed = set("ACGTN")

        if not set(sequence).issubset(allowed):
            raise HTTPException(
                status_code=400,
                detail=f"{filename}: Use DNA characters A, C, G, T and N only."
            )

        if len(sequence) > 10000:
            raise HTTPException(
                status_code=400,
                detail=f"{filename}: Maximum sequence length is 10,000 bases."
            )

        return records[0].id, sequence

    except UnicodeDecodeError:
        raise HTTPException(
            status_code=400,
            detail=f"{filename}: File must be a valid UTF-8 FASTA file."
        )


# EXISTING FEATURE: Compare two DNA sequences
@app.post("/api/genome/compare")
async def compare_genomes(
    file1: UploadFile = File(...),
    file2: UploadFile = File(...)
):
    content1 = await file1.read()
    content2 = await file2.read()

    if len(content1) > 1024 * 1024 or len(content2) > 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="Each uploaded file must be smaller than 1 MB."
        )

    id1, seq1 = read_fasta(content1, file1.filename or "file1")
    id2, seq2 = read_fasta(content2, file2.filename or "file2")

    aligner = PairwiseAligner()
    aligner.mode = "global"
    aligner.match_score = 2
    aligner.mismatch_score = -1
    aligner.open_gap_score = -2
    aligner.extend_gap_score = -0.5

    alignment = aligner.align(seq1, seq2)[0]

    matches = 0
    mismatches = 0
    gaps = 0

    coordinates = alignment.coordinates

    for i in range(1, coordinates.shape[1]):
        start1 = int(coordinates[0, i - 1])
        end1 = int(coordinates[0, i])

        start2 = int(coordinates[1, i - 1])
        end2 = int(coordinates[1, i])

        length1 = abs(end1 - start1)
        length2 = abs(end2 - start2)

        if length1 > 0 and length2 > 0:
            segment1 = seq1[start1:end1]
            segment2 = seq2[start2:end2]

            segment_matches = sum(
                a == b for a, b in zip(segment1, segment2)
            )

            matches += segment_matches
            mismatches += min(length1, length2) - segment_matches

        else:
            gaps += length1 + length2

    alignment_length = matches + mismatches + gaps

    identity = (
        (matches / alignment_length) * 100
        if alignment_length else 0
    )

    return {
        "status": "success",
        "analysis": "Pairwise Global Sequence Alignment",
        "sequence_1": {
            "id": id1,
            "length": len(seq1)
        },
        "sequence_2": {
            "id": id2,
            "length": len(seq2)
        },
        "alignment": {
            "score": round(float(alignment.score), 2),
            "length": alignment_length,
            "matches": matches,
            "mismatches": mismatches,
            "gaps": gaps,
            "identity_percentage": round(identity, 2)
        },
        "method": "Biopython PairwiseAligner",
        "note": (
            "Identity is exact character matches divided by "
            "total alignment columns, including gaps. "
            "This result alone does not establish orthology "
            "or biological functional equivalence."
        )
    }


# NEW FEATURE: Population Genetic Diversity Analysis
@app.post("/api/population/analyze")
async def analyze_population(file: UploadFile = File(...)):

    content = await file.read()

    # File size protection
    if len(content) > 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="The FASTA file must be smaller than 1 MB."
        )

    # Read multiple FASTA records
    try:
        fasta_text = content.decode("utf-8")
        records = list(
            SeqIO.parse(io.StringIO(fasta_text), "fasta")
        )
    except UnicodeDecodeError:
        raise HTTPException(
            status_code=400,
            detail="Upload a valid UTF-8 FASTA file."
        )

    if len(records) < 2:
        raise HTTPException(
            status_code=400,
            detail="Upload at least two DNA sequences."
        )

    if len(records) > 100:
        raise HTTPException(
            status_code=400,
            detail="Maximum 100 DNA samples are supported."
        )

    # Validate DNA sequences
    samples = []

    for record in records:
        sequence = str(record.seq).upper()

        if not sequence:
            raise HTTPException(
                status_code=400,
                detail=f"Sample {record.id} has an empty sequence."
            )

        if not set(sequence).issubset(set("ACGTN")):
            raise HTTPException(
                status_code=400,
                detail=f"Sample {record.id} contains invalid DNA characters."
            )

        if len(sequence) > 10000:
            raise HTTPException(
                status_code=400,
                detail=f"Sample {record.id} exceeds 10,000 bases."
            )

        samples.append({
            "id": record.id,
            "sequence": sequence
        })

    # All sequences must already be aligned
    sequence_lengths = {
        len(sample["sequence"]) for sample in samples
    }

    if len(sequence_lengths) != 1:
        raise HTTPException(
            status_code=400,
            detail=(
                "Sequences must have equal lengths. "
                "Upload a multiple-sequence-aligned FASTA file."
            )
        )

    alignment_length = sequence_lengths.pop()

    # Exclude columns containing N from diversity calculations
    complete_positions = []

    for position in range(alignment_length):
        bases = [
            sample["sequence"][position]
            for sample in samples
        ]

        if all(base in "ACGT" for base in bases):
            complete_positions.append(position)

    if not complete_positions:
        raise HTTPException(
            status_code=400,
            detail="No fully comparable DNA positions were found."
        )

    # Identify variable DNA positions
    variable_positions = []

    for position in complete_positions:
        bases = {
            sample["sequence"][position]
            for sample in samples
        }

        if len(bases) > 1:
            variable_positions.append(position + 1)

    # Identify unique haplotypes using complete positions
    haplotype_sequences = []

    for sample in samples:
        haplotype = "".join(
            sample["sequence"][position]
            for position in complete_positions
        )
        haplotype_sequences.append(haplotype)

    haplotype_counts = Counter(haplotype_sequences)

    unique_haplotypes = len(haplotype_counts)

    haplotype_distribution = []

    for index, (haplotype, count) in enumerate(
        haplotype_counts.items(), start=1
    ):
        sample_ids = [
            samples[i]["id"]
            for i, value in enumerate(haplotype_sequences)
            if value == haplotype
        ]

        haplotype_distribution.append({
            "haplotype_id": f"H{index}",
            "sample_count": count,
            "sample_ids": sample_ids
        })

    # Calculate pairwise differences
    pairwise_results = []
    total_pairwise_differences = 0

    for (i, sample_a), (j, sample_b) in combinations(
        enumerate(samples), 2
    ):
        differences = sum(
            sample_a["sequence"][position]
            != sample_b["sequence"][position]
            for position in complete_positions
        )

        total_pairwise_differences += differences

        pairwise_results.append({
            "sample_1": sample_a["id"],
            "sample_2": sample_b["id"],
            "differences": differences,
            "comparable_sites": len(complete_positions)
        })

    # Basic nucleotide diversity (average pairwise
    # differences per comparable nucleotide site)
    number_of_pairs = len(pairwise_results)

    average_pairwise_differences = (
        total_pairwise_differences / number_of_pairs
        if number_of_pairs else 0
    )

    nucleotide_diversity = (
        average_pairwise_differences / len(complete_positions)
    )

    return {
        "status": "success",
        "analysis": "Population Genetic Diversity Analysis",

        "population_summary": {
            "total_samples": len(samples),
            "sequence_length": alignment_length,
            "comparable_sites": len(complete_positions),
            "excluded_sites_with_ambiguous_bases": (
                alignment_length - len(complete_positions)
            ),
            "variable_sites": len(variable_positions),
            "unique_haplotypes": unique_haplotypes
        },

        "haplotype_distribution": haplotype_distribution,

        "variable_positions": variable_positions,

        "pairwise_comparisons": pairwise_results,

        "diversity_statistics": {
            "average_pairwise_differences": round(
                average_pairwise_differences, 4
            ),
            "nucleotide_diversity": round(
                nucleotide_diversity, 6
            )
        },

        "method": (
            "Aligned DNA column analysis using Biopython "
            "and Python"
        ),

        "scientific_note": (
            "Sequences must be correctly aligned and represent "
            "comparable homologous regions. Columns containing N "
            "were excluded. These basic statistics do not alone "
            "establish population health, inbreeding, species identity, "
            "or genetic rescue suitability. Interpretation requires "
            "validated datasets and additional population-genetic analysis."
        )
    }
# ==========================================
# WILDEDGE RANDOM FOREST HABITAT MODEL
# ==========================================

MODEL_PATH = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "habitat_model.pkl"
)

try:
    habitat_bundle = joblib.load(MODEL_PATH)
    habitat_model = habitat_bundle["model"]
    habitat_features = habitat_bundle["features"]
    print("WildEdge habitat model loaded successfully.")

except Exception as error:
    habitat_model = None
    habitat_features = []
    print("Habitat model loading failed:", error)


class HabitatInput(BaseModel):
    annual_mean_temperature: float = Field(ge=-20, le=60)
    annual_precipitation: float = Field(ge=0, le=15000)
    elevation: float = Field(ge=-500, le=9000)


@app.get("/api/habitat/status")
def habitat_status():
    return {
        "status": "ready" if habitat_model is not None else "unavailable",
        "model": "Random Forest",
        "species": "Asian Elephant",
        "features": habitat_features
    }


@app.post("/api/habitat/predict")
def predict_habitat(data: HabitatInput):

    if habitat_model is None:
        raise HTTPException(
            status_code=503,
            detail="Habitat model is not loaded."
        )

    try:
        input_data = [[
            data.annual_mean_temperature,
            data.annual_precipitation,
            data.elevation
        ]]

        prediction = int(habitat_model.predict(input_data)[0])

        probabilities = habitat_model.predict_proba(input_data)[0]

        model_score = float(probabilities[prediction]) * 100

        return {
            "status": "success",
            "species": "Asian Elephant",
            "model": "Random Forest",
            "classification": (
                "Occurrence-like environmental profile"
                if prediction == 1
                else "Background-like environmental profile"
            ),
            "predicted_class": prediction,
            "model_score": round(model_score, 2),
            "note": (
                "Exploratory model output based on GBIF occurrence "
                "records and randomly sampled background locations. "
                "Background locations are not confirmed absences. "
                "The model score is not a probability of elephant "
                "presence or validated habitat suitability."
            )
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {str(error)}"
        )